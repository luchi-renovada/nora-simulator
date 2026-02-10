import React from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { Button } from "@/components/ui/button";
import { MessageSquare, Users, Briefcase, MapPin, Tags, LogOut, LayoutDashboard } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const MainLayout = () => {
    const location = useLocation();
    const { logout } = useAuth();

    return (
        <div className="flex h-screen bg-background">
            {/* Sidebar */}
            <aside className="w-64 border-r bg-card">
                <div className="p-6">
                    <h1 className="text-2xl font-bold tracking-tight text-primary">NORA</h1>
                </div>
                <nav className="space-y-2 px-4">
                    <Button
                        variant={location.pathname === "/dashboard" ? "secondary" : "ghost"}
                        className="w-full justify-start"
                        asChild
                    >
                        <Link to="/dashboard">
                            <LayoutDashboard className="mr-2 h-4 w-4" />
                            Dashboard
                        </Link>
                    </Button>
                    <Button
                        variant={location.pathname === "/simulator" ? "secondary" : "ghost"}
                        className="w-full justify-start"
                        asChild
                    >
                        <Link to="/simulator">
                            <MessageSquare className="mr-2 h-4 w-4" />
                            Simulador
                        </Link>
                    </Button>
                    <Button
                        variant={location.pathname.startsWith("/users") ? "secondary" : "ghost"}
                        className="w-full justify-start"
                        asChild
                    >
                        <Link to="/users">
                            <Users className="mr-2 h-4 w-4" />
                            Usuarios
                        </Link>
                    </Button>
                    <Button
                        variant={location.pathname.startsWith("/professionals") ? "secondary" : "ghost"}
                        className="w-full justify-start"
                        asChild
                    >
                        <Link to="/professionals">
                            <Briefcase className="mr-2 h-4 w-4" />
                            Profesionales
                        </Link>
                    </Button>
                    <Button
                        variant={location.pathname.startsWith("/locations") ? "secondary" : "ghost"}
                        className="w-full justify-start"
                        asChild
                    >
                        <Link to="/locations">
                            <MapPin className="mr-2 h-4 w-4" />
                            Zonas
                        </Link>
                    </Button>
                    <Button
                        variant={location.pathname.startsWith("/categories") ? "secondary" : "ghost"}
                        className="w-full justify-start"
                        asChild
                    >
                        <Link to="/categories">
                            <Tags className="mr-2 h-4 w-4" />
                            Rubros
                        </Link>
                    </Button>
                </nav>

                <div className="p-4 mt-auto border-t">
                    <Button
                        variant="ghost"
                        className="w-full justify-start text-red-500 hover:text-red-600 hover:bg-red-50"
                        onClick={logout}
                    >
                        <LogOut className="mr-2 h-4 w-4" />
                        Cerrar Sesión
                    </Button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 overflow-auto">
                <Outlet />
            </main>
        </div>
    );
};

export default MainLayout;
