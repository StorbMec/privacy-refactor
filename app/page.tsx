import Image from "next/image"
import { SignInForm } from "@/components/sign-in-form"

export default function AuthPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-white">
      <div className="flex w-full max-w-7xl mx-auto px-4 lg:px-8">
        <div className="w-full lg:w-1/2 flex flex-col justify-center py-12 pr-8">
          <Image
            src="https://privacy.com.br/assets/v10/images/logo-black.svg"
            alt="Privacy Logo"
            width={172}
            height={36}
            className="h-12 w-auto"
          />
          <div className="max-w-md w-full mx-auto">

            <div className="mb-10">

            </div>

            <SignInForm />
          </div>
        </div>

        <div className="hidden lg:flex lg:w-1/2 lg:ml-6">

          <div
            className="flex-1 rounded-[2rem] flex flex-col items-center justify-center py-8 px-8 shadow-xl"
            style={{
              background:
                "linear-gradient(155.98deg, rgba(248, 212, 189, 0) 15.41%, rgba(247, 158, 93, 0.2) 82.83%), linear-gradient(0deg, #F4EEE5, #F4EEE5)",
            }}
          >
            <div className="flex flex-col items-center justify-center flex-1">
              <div className="mb-4">
                <Image
                  src="https://privacy.com.br/assets/v10/images/alternative-logo.webp"
                  alt="Privacy Alternative Logo"
                  width={200}
                  height={200}
                  className="w-auto h-auto max-w-[200px]"
                />
              </div>
              <p className="text-3xl font-normal text-gray-900">Scrape do seu jeito!</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}