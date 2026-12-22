import { Show, UserButton, SignInButton } from "@clerk/astro/react";

export default function LoginButton() {
    return (
        <div className="flex items-center gap-4">
            <Show when="signed-out">
                <SignInButton mode="modal">
                    <button className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded transition-colors">
                        Sign In
                    </button>
                </SignInButton>
            </Show>
            <Show when="signed-in">
                <UserButton />
            </Show>
        </div>
    );
}
