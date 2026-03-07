from flask import Flask, request, jsonify, Response
from urllib.parse import urlparse
from flask_cors import CORS
from curl_cffi import requests as cffi_requests
from bs4 import BeautifulSoup
from camoufox.sync_api import Camoufox
import time
import json

app = Flask(__name__)
CORS(app, resources={
    r"/*": {
        "origins": ["http://localhost:3000"],
        "methods": ["GET", "POST", "OPTIONS", "PUT", "DELETE"],
        "allow_headers": ["Content-Type", "Authorization", "X-Email", "X-Password"]
    }
})

TURNSTILE_URL      = "https://privacy.com.br"
TURNSTILE_SITEKEY  = "0x4AAAAAACDFv8IsPDbdsS-x"

_camoufox_instance = None
_camoufox_browser  = None

def get_browser():
    global _camoufox_instance, _camoufox_browser
    if _camoufox_browser is None:
        _camoufox_instance = Camoufox(headless=True)
        _camoufox_browser  = _camoufox_instance.start()
    return _camoufox_browser

HTML_TEMPLATE = """<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Turnstile</title>
    <script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async></script>
</head>
<body>
    <!-- cf turnstile -->
</body>
</html>"""


def resolve_turnstile() -> str | None:
    turnstile_div = (
        f'<div class="cf-turnstile" data-sitekey="{TURNSTILE_SITEKEY}" '
        f'data-action="login"></div>'
    )
    page_html = HTML_TEMPLATE.replace("<!-- cf turnstile -->", turnstile_div)
    url_with_slash = TURNSTILE_URL + "/"

    try:
        browser = get_browser()
        page = browser.new_page()

        try:
            page.route(url_with_slash, lambda route: route.fulfill(body=page_html, status=200))
            page.goto(url_with_slash)

            token = None
            for _ in range(15):
                try:
                    value = page.input_value("[name=cf-turnstile-response]", timeout=2000)
                    if value:
                        token = value
                        break
                    page.locator("//div[@class='cf-turnstile']").click(timeout=1000)
                    time.sleep(0.5)
                except Exception:
                    time.sleep(0.5)

            return token
        finally:
            page.close()

    except Exception as e:
        app.logger.error(f"[Turnstile] Erro ao resolver: {e}")
        global _camoufox_browser, _camoufox_instance
        try:
            _camoufox_browser.close()
        except Exception:
            pass
        _camoufox_browser  = None
        _camoufox_instance = None
        return None


class PrivacyAPI:
    def __init__(self, token_v2=None, email=None, password=None):
        self.token_v2 = token_v2
        self.email = email
        self.password = password
        self.cffi_session = cffi_requests.Session()
        self.token_v1 = None

    def login(self, turnstile_token: str):
        login_url = "https://service.privacy.com.br/auth/login"
        login_data = {
            "Email": self.email,
            "Document": None,
            "Password": self.password,
            "Locale": "pt-BR",
            "CanReceiveEmail": True,
            "TurnstileToken": turnstile_token,
            "TurnstileMode": "invisible"
        }
        headers = {
            'Host': 'service.privacy.com.br',
            'Accept': 'application/json, text/plain, */*',
            'Content-Type': 'application/json',
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/145.0.0.0 Safari/537.36',
            'Sec-GPC': '1',
            'Origin': 'https://privacy.com.br',
            'Referer': 'https://privacy.com.br/',
        }

        response = self.cffi_session.post(
            login_url, json=login_data, headers=headers, impersonate="chrome120"
        )

        if response.status_code == 200:
            tokens = response.json()
            self.token_v1 = tokens.get("tokenV1")
            self.token_v2 = tokens.get("token")

            second_url = f"https://privacy.com.br/strangler/Authorize?TokenV1={self.token_v1}&TokenV2={self.token_v2}"
            r2 = self.cffi_session.get(second_url, headers={
                "Host": "privacy.com.br",
                "Referer": "https://privacy.com.br/auth?route=sign-in",
            }, impersonate="chrome120", verify=False)

            if r2.status_code == 200:
                return {"success": True, "tokens": {"token_v1": self.token_v1, "token_v2": self.token_v2}}

        try:
            error_msg = response.json().get("message") or response.json().get("error") or "Credenciais inválidas"
        except Exception:
            error_msg = "Falha no login"

        return {"success": False, "error": error_msg}

    def get_profiles(self):
        if not self.token_v2:
            return []

        response = self.cffi_session.get(
            "https://service.privacy.com.br/profile/UserFollowing?page=0&limit=999&nickName=",
            headers={"authorization": f"Bearer {self.token_v2}"},
            impersonate="chrome120"
        )

        if response.status_code == 200:
            profiles = response.json()
            return [{"profileName": p["profileName"], "nickname": p.get("nickname", p["profileName"])} for p in profiles]

        return []

    def get_profile_info(self, profile_name):
        response = self.cffi_session.get(
            f"https://privacy.com.br/profile/{profile_name}", impersonate="chrome120"
        )

        if response.status_code == 200:
            soup = BeautifulSoup(response.text, 'html.parser')
            user_info_div = soup.find('div', {'id': 'wc-content-user-info'})

            if user_info_div:
                el = user_info_div.find('privacy-web-user-info')
                if el:
                    user_attr = el.get('user')
                    if user_attr:
                        try:
                            user_data = json.loads(user_attr)
                            stats = user_data.get('stats', {})
                            images = stats.get('images', 0)
                            videos = stats.get('videos', 0)
                            return {
                                "profileName": user_data.get('profileName'),
                                "name": user_data.get('name'),
                                "userId": user_data.get('userId'),
                                "avatar": user_data.get('avatar'),
                                "cover": user_data.get('cover'),
                                "images": images,
                                "videos": videos,
                                "total": images + videos
                            }
                        except json.JSONDecodeError as e:
                            print(f"Erro ao decodificar JSON: {e}")

        return None


# ─── Rotas ────────────────────────────────────────────────────────────────────

@app.route('/login', methods=['POST', 'OPTIONS'])
def api_login():
    if request.method == 'OPTIONS':
        return '', 200

    if not request.is_json:
        return jsonify({"success": False, "error": "Content-Type must be application/json"}), 415

    try:
        data = request.get_json()
        if not data:
            return jsonify({"success": False, "error": "No JSON data provided"}), 400

        email    = data.get('email')
        password = data.get('password')

        if not email or not password:
            return jsonify({"success": False, "error": "Email and password are required"}), 400

        turnstile_token = resolve_turnstile()
        if not turnstile_token:
            return jsonify({"success": False, "error": "Falha ao resolver o captcha. Tente novamente."}), 503

        api = PrivacyAPI(email=email, password=password)
        result = api.login(turnstile_token=turnstile_token)

        return jsonify(result)

    except Exception as e:
        return jsonify({"success": False, "error": f"Internal server error: {str(e)}"}), 500


@app.route('/profiles', methods=['GET', 'OPTIONS'])
def api_profiles():
    if request.method == 'OPTIONS':
        return '', 200

    try:
        auth_header = request.headers.get('Authorization')
        if not auth_header or not auth_header.startswith('Bearer '):
            return jsonify({"success": False, "error": "Authorization header with Bearer token is required"}), 401

        token_v2 = auth_header.split(' ')[1]
        api = PrivacyAPI(token_v2=token_v2)
        profiles = api.get_profiles()

        return jsonify({"success": True, "profiles": profiles, "count": len(profiles)})

    except Exception as e:
        return jsonify({"success": False, "error": f"Internal server error: {str(e)}"}), 500


@app.route('/profile_info', methods=['GET', 'OPTIONS'])
def api_profile_info():
    if request.method == 'OPTIONS':
        return '', 200

    try:
        auth_header = request.headers.get('Authorization')
        if not auth_header or not auth_header.startswith('Bearer '):
            return jsonify({"success": False, "error": "Authorization header with Bearer token is required"}), 401

        token_v2 = auth_header.split(' ')[1]
        profile_name = request.args.get('profile_name')

        if not profile_name:
            return jsonify({"success": False, "error": "profile_name parameter is required"}), 400

        api = PrivacyAPI(token_v2=token_v2)
        profile_info = api.get_profile_info(profile_name)

        if profile_info:
            return jsonify({"success": True, "profile_info": profile_info})

        return jsonify({"success": False, "error": "Failed to retrieve profile info"}), 404

    except Exception as e:
        return jsonify({"success": False, "error": f"Internal server error: {str(e)}"}), 500


@app.route('/proxy_image', methods=['GET'])
def proxy_image():
    image_url = request.args.get('url')
    if not image_url:
        return jsonify({"error": "Missing url parameter"}), 400

    parsed = urlparse(image_url)
    if parsed.hostname not in ["image.privacy.com.br"]:
        return jsonify({"error": "Domain not allowed"}), 403

    try:
        response = cffi_requests.get(image_url, headers={
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)",
            "Accept": "image/avif,image/webp,image/apng,image/*,*/*;q=0.8",
            "Origin": "https://privacy.com.br",
            "Referer": "https://privacy.com.br/",
        }, impersonate="chrome120", timeout=20, verify=False)

        if response.status_code != 200:
            return jsonify({"error": "Failed to fetch image"}), response.status_code

        return Response(
            response.content,
            content_type=response.headers.get("content-type", "image/jpeg"),
            headers={"Cache-Control": "public, max-age=86400"}
        )

    except Exception as e:
        print("Proxy image error:", e)
        return jsonify({"error": "Internal proxy error"}), 500


if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)