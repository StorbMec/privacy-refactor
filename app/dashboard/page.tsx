"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import {
    Home,
    Search,
    MessageCircle,
    ShoppingBag,
    Bell,
    User,
    LogOut,
    ImageIcon,
    VideoIcon,
    Download,
    MessageSquare,
    Folder,
} from "lucide-react"
import { Checkbox } from "@/components/checkbox"

interface Profile {
    profileName: string
    nickname: string
    name?: string
    avatar?: string
    cover?: string
    images?: number
    videos?: number
    userId?: number
    total?: number
}

export default function DashboardPage() {
    const [activeTab, setActiveTab] = useState("profiles")
    const [profiles, setProfiles] = useState<Profile[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState("")
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [selectedProfile, setSelectedProfile] = useState<Profile | null>(null)
    const [showMediaTypeSelection, setShowMediaTypeSelection] = useState(false)
    const [selectedActions, setSelectedActions] = useState<string[]>([])
    const [selectedMediaTypes, setSelectedMediaTypes] = useState<string[]>([])

    const getProxiedImageUrl = (imageUrl: string | undefined) => {
        if (!imageUrl) return undefined
        return `http://localhost:5000/proxy_image?url=${encodeURIComponent(imageUrl)}`
    }

    useEffect(() => {
        const fetchProfiles = async () => {
            try {
                setIsLoading(true)
                setError("")

                const token = localStorage.getItem("token_v2")

                if (!token) {
                    setError("Token não encontrado. Faça login novamente.")
                    return
                }

                const response = await fetch(`http://localhost:5000/profiles`, {
                    method: "GET",
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "application/json",
                    },
                })

                const data = await response.json()

                if (data.success && data.profiles) {
                    const profilesWithInfo = await Promise.all(
                        data.profiles.map(async (profile: Profile) => {
                            try {
                                const infoResponse = await fetch(
                                    `http://localhost:5000/profile_info?profile_name=${profile.profileName}`,
                                    {
                                        method: "GET",
                                        headers: {
                                            Authorization: `Bearer ${token}`,
                                            "Content-Type": "application/json",
                                        },
                                    },
                                )

                                const infoData = await infoResponse.json()

                                if (infoData.success && infoData.profile_info) {
                                    return {
                                        ...profile,
                                        name: infoData.profile_info.name,
                                        avatar: infoData.profile_info.avatar,
                                        cover: infoData.profile_info.cover,
                                        images: infoData.profile_info.images,
                                        videos: infoData.profile_info.videos,
                                        userId: infoData.profile_info.userId,
                                        total: infoData.profile_info.total,
                                    }
                                }

                                return profile
                            } catch (err) {
                                console.error(`Error fetching info for ${profile.profileName}:`, err)
                                return profile
                            }
                        }),
                    )

                    setProfiles(profilesWithInfo)
                } else {
                    setError(data.error || "Erro ao carregar perfis")
                }
            } catch (err) {
                console.error("Error fetching profiles:", err)
                setError("Erro ao conectar com o servidor")
            } finally {
                setIsLoading(false)
            }
        }

        fetchProfiles()
    }, [])

    const handleProfileSelect = (profile: Profile) => {
        setSelectedProfile(profile)
        setIsModalOpen(true)
        setShowMediaTypeSelection(false)
        setSelectedActions([])
        setSelectedMediaTypes([])
    }

    const toggleActionSelect = (action: string) => {
        setSelectedActions((prev) => {
            if (action === "download_all") {
                if (prev.includes("download_all")) {
                    return []
                } else {
                    return ["profile_media", "purchased_media", "chat_media", "download_all"]
                }
            } else {
                const newSelection = prev.includes(action)
                    ? prev.filter((a) => a !== action)
                    : [...prev, action]

                const otherActions = ["profile_media", "purchased_media", "chat_media"]
                const allOtherSelected = otherActions.every(a => newSelection.includes(a))

                if (allOtherSelected && !newSelection.includes("download_all")) {
                    return [...newSelection, "download_all"]
                } else if (!allOtherSelected && newSelection.includes("download_all")) {
                    return newSelection.filter(a => a !== "download_all")
                }

                return newSelection
            }
        })
    }

    const toggleMediaTypeSelect = (mediaType: string) => {
        setSelectedMediaTypes((prev) => {
            if (mediaType === "3") {
                if (prev.includes("3")) {
                    return []
                } else {
                    return ["1", "2", "3"]
                }
            } else {
                const newSelection = prev.includes(mediaType)
                    ? prev.filter((m) => m !== mediaType)
                    : [...prev, mediaType]

                const otherMediaTypes = ["1", "2"]
                const allOtherSelected = otherMediaTypes.every(m => newSelection.includes(m))

                if (allOtherSelected && !newSelection.includes("3")) {
                    return [...newSelection, "3"]
                } else if (!allOtherSelected && newSelection.includes("3")) {
                    return newSelection.filter(m => m !== "3")
                }

                return newSelection
            }
        })
    }

    const handleContinue = () => {
        if (selectedActions.length > 0) {
            setShowMediaTypeSelection(true)
        }
    }

    const handleDownload = async () => {
        const token = localStorage.getItem("token_v2")

        console.log("[v0] Download requested:", {
            profile: selectedProfile?.profileName,
            actions: selectedActions,
            mediaTypes: selectedMediaTypes.map((mt) => (mt === "1" ? "Fotos" : mt === "2" ? "Vídeos" : "Ambos")),
        })

        setIsModalOpen(false)
        setShowMediaTypeSelection(false)
        setSelectedActions([])
        setSelectedMediaTypes([])
    }

    return (
        <div className="min-h-screen bg-white">
            <header className="sticky top-0 z-50 border-b bg-white">
                <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
                    <div className="flex items-center gap-8">
                        <Image
                            src="https://privacy.com.br/assets/v10/images/logo-black.svg"
                            alt="Privacy Logo"
                            width={120}
                            height={30}
                            className="h-8 w-auto"
                        />
                    </div>

                    <div className="flex items-center gap-4">
                        <Button variant="ghost" size="icon" className="relative">
                            <Bell className="h-5 w-5" />
                            <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#f6842c]" />
                        </Button>
                        <Avatar className="h-9 w-9 cursor-pointer border-2 border-[#f6842c]">
                            <AvatarImage src="/abstract-geometric-shapes.png" />
                            <AvatarFallback>ME</AvatarFallback>
                        </Avatar>
                    </div>
                </div>
            </header>

            <div className="mx-auto flex max-w-7xl">
                <aside className="sticky top-16 h-[calc(100vh-4rem)] w-64 border-r bg-white p-4">
                    <nav className="space-y-2">
                        <Button
                            variant={activeTab === "profiles" ? "secondary" : "ghost"}
                            className={`w-full justify-start ${activeTab === "profiles" ? "bg-[#F4EEE5] text-[#f6842c]" : ""}`}
                            onClick={() => setActiveTab("profiles")}
                        >
                            <Home className="mr-3 h-5 w-5" />
                            Perfis
                        </Button>
                        <Button
                            variant={activeTab === "explore" ? "secondary" : "ghost"}
                            className={`w-full justify-start ${activeTab === "explore" ? "bg-[#F4EEE5] text-[#f6842c]" : ""}`}
                            onClick={() => setActiveTab("explore")}
                        >
                            <Search className="mr-3 h-5 w-5" />
                            Explorar
                        </Button>
                        <Button
                            variant={activeTab === "messages" ? "secondary" : "ghost"}
                            className={`w-full justify-start ${activeTab === "messages" ? "bg-[#F4EEE5] text-[#f6842c]" : ""}`}
                            onClick={() => setActiveTab("messages")}
                        >
                            <MessageCircle className="mr-3 h-5 w-5" />
                            Mensagens
                        </Button>
                        <Button
                            variant={activeTab === "purchases" ? "secondary" : "ghost"}
                            className={`w-full justify-start ${activeTab === "purchases" ? "bg-[#F4EEE5] text-[#f6842c]" : ""}`}
                            onClick={() => setActiveTab("purchases")}
                        >
                            <ShoppingBag className="mr-3 h-5 w-5" />
                            Downloads
                        </Button>
                        <Button
                            variant={activeTab === "profile" ? "secondary" : "ghost"}
                            className={`w-full justify-start ${activeTab === "profile" ? "bg-[#F4EEE5] text-[#f6842c]" : ""}`}
                            onClick={() => setActiveTab("profile")}
                        >
                            <User className="mr-3 h-5 w-5" />
                            Meu Perfil
                        </Button>

                        <div className="pt-4 mt-4 border-t">
                            <Button
                                variant="ghost"
                                className="w-full justify-start text-red-600 hover:text-red-700 hover:bg-red-50"
                                onClick={() => {
                                    localStorage.removeItem("token_v2")
                                    localStorage.removeItem("token_v1")
                                    window.location.href = "/"
                                }}
                            >
                                <LogOut className="mr-3 h-5 w-5" />
                                Sair
                            </Button>
                        </div>
                    </nav>
                </aside>

                <main className="flex-1">
                    <div className="p-6">
                        <div className="mb-6">
                            <h1 className="text-2xl font-bold text-gray-900">Perfis Disponíveis</h1>
                            <p className="text-sm text-gray-500 mt-1">
                                {isLoading ? "Carregando..." : `${profiles.length} perfis encontrados`}
                            </p>
                        </div>

                        {isLoading ? (
                            <div className="flex items-center justify-center py-20">
                                <svg
                                    className="w-10 h-10 animate-spin text-[#f6842c]"
                                    viewBox="0 0 24 24"
                                    xmlns="http://www.w3.org/2000/svg"
                                    fill="none"
                                >
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                    <path
                                        className="opacity-75"
                                        fill="currentColor"
                                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                                    />
                                </svg>
                            </div>
                        ) : error ? (
                            <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-center">
                                <p className="text-red-800">{error}</p>
                            </div>
                        ) : profiles.length === 0 ? (
                            <div className="rounded-lg border border-gray-200 bg-gray-50 p-8 text-center">
                                <p className="text-gray-600">Nenhum perfil encontrado</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {profiles.map((profile, index) => (
                                    <Card key={index} className="py-0 overflow-hidden border shadow-sm hover:shadow-md transition-shadow">
                                        <div className="relative h-48 bg-gradient-to-br from-[#F4EEE5] to-[#FBF6F0] overflow-hidden rounded-t-lg">
                                            {profile.cover ? (
                                                <img
                                                    src={getProxiedImageUrl(profile.cover) || "/placeholder.svg"}
                                                    alt={`${profile.name} cover`}
                                                    className="w-full h-full object-cover"
                                                />
                                            ) : (
                                                <div className="flex items-center justify-center h-full">
                                                    <div className="text-6xl font-bold text-[#f6842c] opacity-20">
                                                        {profile.profileName[0].toUpperCase()}
                                                    </div>
                                                </div>
                                            )}
                                        </div>

                                        <div className="p-4">
                                            <div className="flex items-start gap-3 mb-4">
                                                <Avatar className="h-12 w-12 border-2 border-white -mt-6 relative z-10 bg-[#f6842c]">
                                                    {profile.avatar ? (
                                                        <AvatarImage
                                                            src={getProxiedImageUrl(profile.avatar) || "/placeholder.svg"}
                                                            alt={profile.name}
                                                        />
                                                    ) : null}
                                                    <AvatarFallback className="bg-[#f6842c] text-white">
                                                        {profile.profileName[0].toUpperCase()}
                                                    </AvatarFallback>
                                                </Avatar>
                                                <div className="flex-1 min-w-0 pt-1">
                                                    <h3 className="font-semibold text-gray-900 -mt-6 truncate">
                                                        {profile.name || profile.profileName}
                                                    </h3>
                                                    <p className="text-sm text-gray-500">@{profile.nickname}</p>
                                                </div>
                                            </div>

                                            {(profile.images !== undefined || profile.videos !== undefined) && (
                                                <div className="flex items-center justify-center gap-6 mb-4 py-1.5 px-3 bg-[#F4EEE5] rounded-lg">
                                                    {profile.images !== undefined && (
                                                        <div className="flex items-center gap-1.5">
                                                            <ImageIcon className="h-4 w-4 text-[#f6842c]" />
                                                            <span className="font-medium text-gray-700">{profile.images}</span>
                                                        </div>
                                                    )}
                                                    {profile.videos !== undefined && (
                                                        <div className="flex items-center gap-1.5">
                                                            <VideoIcon className="h-4 w-4 text-[#f6842c]" />
                                                            <span className="font-medium text-gray-700">{profile.videos}</span>
                                                        </div>
                                                    )}

                                                    {(profile.total !== undefined && profile !== undefined) && (
                                                        <div className="flex items-center gap-1.5">
                                                            <Folder className="h-4 w-4 text-[#f6842c]" />
                                                            <span className="font-medium text-gray-700">
                                                                {profile.total}
                                                            </span>
                                                        </div>
                                                    )}
                                                </div>
                                            )}

                                            <Button
                                                className="w-full bg-[#f6842c] text-white hover:bg-[#e57520]"
                                                onClick={() => handleProfileSelect(profile)}
                                            >
                                                Selecionar Perfil
                                            </Button>
                                        </div>
                                    </Card>
                                ))}
                            </div>
                        )}
                    </div>
                </main>
            </div>

            <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>
                            {showMediaTypeSelection
                                ? "Selecionar Tipo de Mídia"
                                : `Ações - ${selectedProfile?.name || selectedProfile?.nickname}`}
                        </DialogTitle>
                        <DialogDescription>
                            {showMediaTypeSelection ? "Escolha os tipos de mídia para download" : "Selecione uma ou mais ações"}
                        </DialogDescription>
                    </DialogHeader>

                    {!showMediaTypeSelection ? (
                        <div className="space-y-4 py-4">
                            <div className="space-y-3">
                                <div className="flex items-start space-x-3 p-3 rounded-lg border hover:bg-[#F4EEE5] transition-colors">
                                    <Checkbox
                                        id="download_all"
                                        checked={selectedActions.includes("download_all")}
                                        onCheckedChange={() => toggleActionSelect("download_all")}
                                        className="mt-1"
                                    />
                                    <Label htmlFor="download_all" className="flex-1 cursor-pointer">
                                        <div className="flex items-start gap-3">
                                            <Folder className="h-5 w-5 text-[#f6842c] mt-0.5" />
                                            <div>
                                                <div className="font-semibold">Baixar tudo</div>
                                                <div className="text-xs text-muted-foreground">Todo o conteúdo disponível</div>
                                            </div>
                                        </div>
                                    </Label>
                                </div>

                                <div className="flex items-start space-x-3 p-3 rounded-lg border hover:bg-[#F4EEE5] transition-colors">
                                    <Checkbox
                                        id="profile_media"
                                        checked={selectedActions.includes("profile_media")}
                                        onCheckedChange={() => toggleActionSelect("profile_media")}
                                        className="mt-1"
                                    />
                                    <Label htmlFor="profile_media" className="flex-1 cursor-pointer">
                                        <div className="flex items-start gap-3">
                                            <Download className="h-5 w-5 text-[#f6842c] mt-0.5" />
                                            <div>
                                                <div className="font-semibold">Baixar mídias do perfil</div>
                                                <div className="text-xs text-muted-foreground">Download de posts públicos</div>
                                            </div>
                                        </div>
                                    </Label>
                                </div>

                                <div className="flex items-start space-x-3 p-3 rounded-lg border hover:bg-[#F4EEE5] transition-colors">
                                    <Checkbox
                                        id="purchased_media"
                                        checked={selectedActions.includes("purchased_media")}
                                        onCheckedChange={() => toggleActionSelect("purchased_media")}
                                        className="mt-1"
                                    />
                                    <Label htmlFor="purchased_media" className="flex-1 cursor-pointer">
                                        <div className="flex items-start gap-3">
                                            <ShoppingBag className="h-5 w-5 text-[#f6842c] mt-0.5" />
                                            <div>
                                                <div className="font-semibold">Baixar mídias compradas</div>
                                                <div className="text-xs text-muted-foreground">Conteúdo pago adquirido</div>
                                            </div>
                                        </div>
                                    </Label>
                                </div>

                                <div className="flex items-start space-x-3 p-3 rounded-lg border hover:bg-[#F4EEE5] transition-colors">
                                    <Checkbox
                                        id="chat_media"
                                        checked={selectedActions.includes("chat_media")}
                                        onCheckedChange={() => toggleActionSelect("chat_media")}
                                        className="mt-1"
                                    />
                                    <Label htmlFor="chat_media" className="flex-1 cursor-pointer">
                                        <div className="flex items-start gap-3">
                                            <MessageSquare className="h-5 w-5 text-[#f6842c] mt-0.5" />
                                            <div>
                                                <div className="font-semibold">Baixar mídias do chat</div>
                                                <div className="text-xs text-muted-foreground">Mensagens privadas</div>
                                            </div>
                                        </div>
                                    </Label>
                                </div>


                            </div>

                            <div className="flex gap-2 pt-2">
                                <Button
                                    variant="ghost"
                                    className="flex-1 hover:bg-red-50 hover:text-red-600"
                                    onClick={() => setIsModalOpen(false)}
                                >
                                    Cancelar
                                </Button>
                                <Button
                                    className="flex-1 bg-[#f6842c] text-white hover:bg-[#e57520] disabled:opacity-50 disabled:cursor-not-allowed"
                                    onClick={handleContinue}
                                    disabled={selectedActions.length === 0}
                                >
                                    Continuar
                                </Button>
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-4 py-4">
                            <div className="space-y-3">
                                <div className="flex items-start space-x-3 p-3 rounded-lg border hover:bg-[#F4EEE5] transition-colors">
                                    <Checkbox
                                        id="all_media"
                                        checked={selectedMediaTypes.includes("3")}
                                        onCheckedChange={() => toggleMediaTypeSelect("3")}
                                        className="mt-1"
                                    />
                                    <Label htmlFor="all_media" className="flex-1 cursor-pointer">
                                        <div className="flex items-start gap-3">
                                            <Folder className="h-5 w-5 text-[#f6842c] mt-0.5" />
                                            <div>
                                                <div className="font-semibold">Todos</div>
                                                <div className="text-xs text-muted-foreground">Fotos e vídeos</div>
                                            </div>
                                        </div>
                                    </Label>
                                </div>

                                <div className="flex items-start space-x-3 p-3 rounded-lg border hover:bg-[#F4EEE5] transition-colors">
                                    <Checkbox
                                        id="photos"
                                        checked={selectedMediaTypes.includes("1")}
                                        onCheckedChange={() => toggleMediaTypeSelect("1")}
                                        className="mt-1"
                                    />
                                    <Label htmlFor="photos" className="flex-1 cursor-pointer">
                                        <div className="flex items-start gap-3">
                                            <ImageIcon className="h-5 w-5 text-[#f6842c] mt-0.5" />
                                            <div>
                                                <div className="font-semibold">Fotos</div>
                                                <div className="text-xs text-muted-foreground">Apenas imagens</div>
                                            </div>
                                        </div>
                                    </Label>
                                </div>

                                <div className="flex items-start space-x-3 p-3 rounded-lg border hover:bg-[#F4EEE5] transition-colors">
                                    <Checkbox
                                        id="videos"
                                        checked={selectedMediaTypes.includes("2")}
                                        onCheckedChange={() => toggleMediaTypeSelect("2")}
                                        className="mt-1"
                                    />
                                    <Label htmlFor="videos" className="flex-1 cursor-pointer">
                                        <div className="flex items-start gap-3">
                                            <VideoIcon className="h-5 w-5 text-[#f6842c] mt-0.5" />
                                            <div>
                                                <div className="font-semibold">Vídeos</div>
                                                <div className="text-xs text-muted-foreground">Apenas vídeos</div>
                                            </div>
                                        </div>
                                    </Label>
                                </div>
                            </div>

                            <div className="flex gap-2 pt-2">
                                <Button
                                    variant="ghost"
                                    className="flex-1 hover:bg-gray-100"
                                    onClick={() => setShowMediaTypeSelection(false)}
                                >
                                    Voltar
                                </Button>
                                <Button
                                    className="flex-1 bg-[#f6842c] text-white hover:bg-[#e57520] disabled:opacity-50 disabled:cursor-not-allowed"
                                    onClick={handleDownload}
                                    disabled={selectedMediaTypes.length === 0}
                                >
                                    Baixar
                                </Button>
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    )
}