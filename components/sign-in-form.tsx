"use client"

import type React from "react"
import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"

export function SignInForm() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [isEmailFocused, setIsEmailFocused] = useState(false)
  const [isPasswordFocused, setIsPasswordFocused] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const [errorType, setErrorType] = useState<"warning" | "error">("warning")
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!isFormValid || isLoading) return

    setIsLoading(true)
    setError("")

    try {
      const response = await fetch("http://localhost:5000/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      })

      const data = await response.json()

      if (data.success && data.tokens) {
        localStorage.setItem("token_v2", data.tokens.token_v2)
        localStorage.setItem("token_v1", data.tokens.token_v1)
        router.push("/dashboard")
      } else {
        if (response.status >= 500) {
          setErrorType("error")
          setError("Ocorreu um erro, tente novamente mais tarde")
        } else {
          setErrorType("warning")
          setError(data.error || "Falha no login. Verifique suas credenciais.")
        }
      }
    } catch (err) {
      console.error("[v0] Login error:", err)
      setErrorType("error")
      setError("Erro ao conectar com o servidor. Verifique se a API está rodando.")
    } finally {
      setIsLoading(false)
    }
  }

  const isFormValid = email.trim() !== "" && password.trim() !== ""
  const shouldShowPasswordToggle = password.trim() !== ""
  const canLogin = isFormValid && !isLoading

  return (
    <div className="w-full max-w-2xl mx-auto space-y-4">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="relative">
          <input
            id="email"
            type="text"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onFocus={() => setIsEmailFocused(true)}
            onBlur={() => setIsEmailFocused(false)}
            placeholder=" "
            className="peer h-14 w-full rounded-[28px] bg-gray-50 px-6 pt-6 text-base text-gray-900 outline-none transition-all duration-300"
            disabled={isLoading}
          />
          <label
            htmlFor="email"
            className={`absolute left-6 top-1/2 -translate-y-1/2 text-base transition-all duration-300 pointer-events-none peer-focus:top-3 peer-focus:text-xs peer-focus:translate-y-0 peer-[:not(:placeholder-shown)]:top-3 peer-[:not(:placeholder-shown)]:text-xs peer-[:not(:placeholder-shown)]:translate-y-0 ${isEmailFocused ? "text-[#F79E5D]" : "text-gray-400"
              }`}
          >
            Email/CPF
          </label>
        </div>

        <div className="relative">
          <input
            id="password"
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onFocus={() => setIsPasswordFocused(true)}
            onBlur={() => setIsPasswordFocused(false)}
            placeholder=" "
            className="peer h-14 w-full rounded-[28px] bg-gray-50 px-6 pt-6 pr-14 text-base text-gray-900 outline-none transition-all duration-300"
            disabled={isLoading}
          />
          <label
            htmlFor="password"
            className={`absolute left-6 top-1/2 -translate-y-1/2 text-base transition-all duration-300 pointer-events-none peer-focus:top-3 peer-focus:text-xs peer-focus:translate-y-0 peer-[:not(:placeholder-shown)]:top-3 peer-[:not(:placeholder-shown)]:text-xs peer-[:not(:placeholder-shown)]:translate-y-0 ${isPasswordFocused ? "text-[#F79E5D]" : "text-gray-400"
              }`}
          >
            Senha
          </label>

          {shouldShowPasswordToggle && (
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className={`absolute right-6 top-1/2 -translate-y-1/2 transition-colors duration-200 w-4 h-4 ${isPasswordFocused ? "text-[#F79E5D]" : "text-gray-500"
                } hover:text-[#F68D42]`}
            >
              {showPassword ? (
                <svg className="w-full h-full" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
                  <path
                    d="M876.8 156.8c0-9.6-3.2-16-9.6-22.4-6.4-6.4-12.8-9.6-22.4-9.6-9.6 0-16 3.2-22.4 9.6L736 220.8c-64-32-137.6-51.2-224-60.8-160 16-288 73.6-377.6 176C44.8 438.4 0 496 0 512s48 73.6 134.4 176c22.4 25.6 44.8 48 73.6 67.2l-86.4 89.6c-6.4 6.4-9.6 12.8-9.6 22.4 0 9.6 3.2 16 9.6 22.4 6.4 6.4 12.8 9.6 22.4 9.6 9.6 0 16-3.2 22.4-9.6l704-710.4c3.2-6.4 6.4-12.8 25.6-22.4Zm-646.4 528c-76.8-70.4-128-128-153.6-172.8 28.8-48 80-105.6 153.6-172.8C304 272 400 230.4 512 224c64 3.2 124.8 19.2 176 44.8l-54.4 54.4C598.4 300.8 560 288 512 288c-64 0-115.2 22.4-160 64s-64 96-64 160c0 48 12.8 89.6 35.2 124.8L256 707.2c-9.6-6.4-19.2-16-25.6-22.4Zm140.8-96c-12.8-22.4-19.2-48-19.2-76.8 0-44.8 16-83.2 48-112 32-28.8 67.2-48 112-48 28.8 0 54.4 6.4 73.6 19.2L371.2 588.8ZM889.599 336c-12.8-16-28.8-28.8-41.6-41.6l-48 48c73.6 67.2 124.8 124.8 150.4 169.6-28.8 48-80 105.6-153.6 172.8-73.6 67.2-172.8 108.8-284.8 115.2-51.2-3.2-99.2-12.8-140.8-28.8l-48 48c57.6 22.4 118.4 38.4 188.8 44.8 160-16 288-73.6 377.6-176C979.199 585.6 1024 528 1024 512s-48.001-73.6-134.401-176Z"
                    fill="currentColor"
                  />
                  <path
                    d="M511.998 672c-12.8 0-25.6-3.2-38.4-6.4l-51.2 51.2c28.8 12.8 57.6 19.2 89.6 19.2 64 0 115.2-22.4 160-64 41.6-41.6 64-96 64-160 0-32-6.4-64-19.2-89.6l-51.2 51.2c3.2 12.8 6.4 25.6 6.4 38.4 0 44.8-16 83.2-48 112-32 28.8-67.2 48-112 48Z"
                    fill="currentColor"
                  />
                </svg>
              ) : (
                <svg className="w-full h-full" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
                  <path
                    fill="currentColor"
                    d="M512 160c320 0 512 352 512 352S832 864 512 864 0 512 0 512s192-352 512-352zm0 64c-225.28 0-384.128 208.064-436.8 288 52.608 79.872 211.456 288 436.8 288 225.28 0 384.128-208.064 436.8-288-52.608-79.872-211.456-288-436.8-288zm0 64a224 224 0 1 1 0 448 224 224 0 0 1 0-448zm0 64a160.192 160.192 0 0 0-160 160c0 88.192 71.744 160 160 160s160-71.808 160-160-71.744-160-160-160z"
                  />
                </svg>
              )}
            </button>
          )}
        </div>

        <div className="flex justify-end">
          <Link
            href="/forgot-password"
            className="text-sm text-gray-700 hover:text-[#F79E5D] transition-colors duration-200"
          >
            Esqueceu sua senha?
          </Link>
        </div>

        <Button
          type="submit"
          disabled={!canLogin}
          className={`w-full h-10 text-base font-medium rounded-[28px] text-white hover:opacity-90 transition-all disabled:opacity-100 flex items-center justify-center gap-2 ${!canLogin ? "cursor-not-allowed" : "cursor-pointer"
            }`}
          style={{ backgroundColor: canLogin ? "#f6842c" : "#F4EEE5" }}
        >
          {isLoading && (
            <svg className="w-5 h-5 animate-spin" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
          )}
          {isLoading ? "Entrando..." : "Entrar"}
        </Button>

        {error && (
          <div className="alert-text fade-in mt-3 animate-in slide-in-from-top-2 duration-300">
            <div
              className={`rounded-lg p-4 flex items-start gap-3 ${errorType === "error"
                  ? "bg-[#fef0f0] border border-[#fbc4c4]"
                  : "bg-[#fef0e6] border border-[#f5dab1]"
                }`}
              role="alert"
            >
              <div className={`flex-shrink-0 w-6 h-6 ${errorType === "error" ? "text-[#f56c6c]" : "text-[#e6a23c]"}`}>
                {errorType === "error" ? (
                  <svg viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg" fill="currentColor">
                    <path d="M512 64a448 448 0 1 1 0 896 448 448 0 0 1 0-896zm0 393.664L407.936 353.6a38.4 38.4 0 1 0-54.336 54.336L457.664 512 353.6 616.064a38.4 38.4 0 1 0 54.336 54.336L512 566.336 616.064 670.4a38.4 38.4 0 1 0 54.336-54.336L566.336 512 670.4 407.936a38.4 38.4 0 1 0-54.336-54.336L512 457.664z" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg" fill="currentColor">
                    <path d="M512 64a448 448 0 1 1 0 896 448 448 0 0 1 0-896zm0 192a58.432 58.432 0 0 0-58.24 63.744l23.36 256.384a35.072 35.072 0 0 0 69.76 0l23.296-256.384A58.432 58.432 0 0 0 512 256zm0 512a51.2 51.2 0 1 0 0-102.4 51.2 51.2 0 0 0 0 102.4z" />
                  </svg>
                )}
              </div>
              <div className="flex-1">
                <p className={`text-sm leading-relaxed ${errorType === "error" ? "text-[#8a3a3a]" : "text-[#8f6e3a]"}`}>
                  {error}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setError("")}
                className="flex-shrink-0 w-4 h-4 text-[#c1c1ca] hover:text-[#909399] transition-colors cursor-pointer"
              >
                <svg viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg" fill="currentColor">
                  <path d="M764.288 214.592 512 466.88 259.712 214.592a31.936 31.936 0 0 0-45.12 45.12L466.752 512 214.528 764.224a31.936 31.936 0 1 0 45.12 45.184L512 557.184l252.288 252.288a31.936 31.936 0 0 0 45.12-45.12L557.12 512.064l252.288-252.352a31.936 31.936 0 1 0-45.12-45.184z" />
                </svg>
              </button>
            </div>
          </div>
        )}
      </form>

      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t border-gray-200" />
        </div>
        <div className="relative flex justify-center text-sm">
          <span className="bg-white px-4 text-black-500">ou entrar com</span>
        </div>
      </div>

      <div className="flex justify-center gap-4">
        <Button
          variant="outline"
          type="button"
          className="w-14 h-14 rounded-full border-gray-200 p-0 hover:opacity-80 bg-transparent cursor-pointer"
          style={{ backgroundColor: "#F9F6F2" }}
        >
          <svg className="w-5 h-5" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 494 512">
            <path fill="currentColor" d="M489.2 263.6c0-17.7-1.6-34.8-4.5-51.2l-233.3 0 0 96.9 133.3 0c-5.9 31.2-23.4 57.6-49.8 75.3l0 63 80.4 0c46.8-43.7 73.9-107.9 73.9-184.1zM251.5 508.2c66.9 0 122.9-22.3 163.9-60.5l-80.4-63c-22.1 15-50.2 24.1-83.5 24.1-64.4 0-119.1-43.9-138.7-103.1l-82.4 0 0 64.6C71.1 452 154.7 508.2 251.5 508.2zM112.8 305.5c-5-15-7.9-30.9-7.9-47.6s2.9-32.5 7.9-47.6l0-64.6-82.4 0C13.5 179.4 3.8 217.4 3.8 257.9s9.7 78.5 26.6 112.2l64.2-50.5 18.2-14.1zM251.5 107.3c36.5 0 68.9 12.7 94.8 37.3l70.9-71.7c-43-40.5-98.8-65.3-165.7-65.3-96.8 0-180.4 56.2-221.1 138.1l82.4 64.6c19.6-59.2 74.3-103.1 138.7-103.1z" />
          </svg>
        </Button>

        <Button
          variant="outline"
          type="button"
          className="w-14 h-14 rounded-full border-gray-200 p-0 hover:opacity-80 bg-transparent cursor-pointer"
          style={{ backgroundColor: "#F9F6F2" }}
        >
          <svg className="w-5 h-5" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
            <path fill="currentColor" d="M403.2 24L481.7 24 310.2 220 512 486.8 354 486.8 230.2 325.1 88.7 486.8 10 486.8 193.5 277.1 0 24 162 24 273.8 171.9 403.2 24zM375.6 439.9l43.5 0-280.8-371.4-46.7 0 284 371.4z" />
          </svg>
        </Button>

        <Button
          variant="outline"
          type="button"
          className="w-14 h-14 rounded-full border-gray-200 p-0 hover:opacity-80 bg-transparent cursor-pointer"
          style={{ backgroundColor: "#F9F6F2" }}
        >
          <svg className="w-5 h-5" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 417 512">
            <path fill="currentColor" d="M403.5 174.5c-3 2.3-55.4 31.8-55.4 97.5 0 76 66.7 102.9 68.7 103.5-.3 1.6-10.6 36.8-35.2 72.7-21.9 31.5-44.8 63-79.6 63s-43.8-20.2-84-20.2c-39.2 0-53.1 20.9-84.9 20.9s-54.1-29.2-79.6-65c-29.6-42.1-53.5-107.5-53.5-169.5 0-99.5 64.7-152.3 128.4-152.3 33.8 0 62.1 22.2 83.3 22.2 20.2 0 51.8-23.6 90.3-23.6 14.6 0 67 1.3 101.5 50.8zM283.7 81.6c15.9-18.9 27.2-45.1 27.2-71.3 0-3.6-.3-7.3-1-10.3-25.9 1-56.7 17.3-75.3 38.8-14.6 16.6-28.2 42.8-28.2 69.4 0 4 .7 8 1 9.3 1.6 .3 4.3 .7 7 .7 23.2 0 52.5-15.6 69.4-36.5z" />
          </svg>
        </Button>
      </div>

      <p className="text-center text-sm text-gray-700">
        Não tem uma conta?{" "}
        <Link href="/auth?route=sign-up" className="text-[#F79E5D] hover:text-[#F68D42] font-medium">
          Cadastre-se
        </Link>
      </p>
    </div>
  )
}