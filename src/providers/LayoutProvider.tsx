// src/ui/LayoutProvider.tsx
import Sidebar from "@/components/Sidebar";

export default function LayoutProvider({ children }: { children: React.ReactNode }) {
    return (
        <div className="flex h-screen flex-row overflow-hidden">
            <Sidebar />
            <div className="flex flex-col flex-1 relative min-w-0">
                <main className="flex-1 overflow-y-auto min-h-0">
                    {children}
                </main>
            </div>
        </div>
    );
}