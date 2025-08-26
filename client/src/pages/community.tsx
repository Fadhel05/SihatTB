import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BackButton } from "@/components/back-button";
import { SihatButton } from "@/components/sihat-button";
import { Users, Heart, MessageCircle, ThumbsUp, BookOpen } from "lucide-react";

interface CommunityPost {
  id: string;
  title: string;
  body: string;
  category: "community" | "rehabilitatif";
  created_at: Date;
  likes_count?: number;
  comments_count?: number;
}

export default function Community() {
  const [selectedTab, setSelectedTab] = useState("discussions");

  const { data: posts = [], isLoading } = useQuery({
    queryKey: ["/api/education", "community"],
    queryFn: async () => {
      const response = await fetch("/api/education?category=community");
      if (!response.ok) throw new Error("Failed to fetch community posts");
      return response.json() as Promise<CommunityPost[]>;
    },
  });

  const { data: rehabilitationPosts = [] } = useQuery({
    queryKey: ["/api/education", "rehabilitatif"],
    queryFn: async () => {
      const response = await fetch("/api/education?category=rehabilitatif");
      if (!response.ok) throw new Error("Failed to fetch rehabilitation posts");
      return response.json() as Promise<CommunityPost[]>;
    },
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-sihat-blue border-t-transparent rounded-full"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-sihat-blue to-sihat-teal p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <BackButton fallbackPath="/patient" />
          <div>
            <h1 className="text-2xl font-bold text-white">Komunitas & Dukungan</h1>
            <p className="text-white/80">Berbagi pengalaman dan dukungan sesama pejuang TB</p>
          </div>
        </div>

        {/* Tabs */}
        <Tabs value={selectedTab} onValueChange={setSelectedTab} className="mb-6">
          <TabsList className="grid w-full grid-cols-2 bg-white/20 backdrop-blur-sm">
            <TabsTrigger value="discussions" className="text-white data-[state=active]:bg-white data-[state=active]:text-sihat-blue">
              <MessageCircle className="h-4 w-4 mr-2" />
              Diskusi Komunitas
            </TabsTrigger>
            <TabsTrigger value="rehabilitation" className="text-white data-[state=active]:bg-white data-[state=active]:text-sihat-blue">
              <Heart className="h-4 w-4 mr-2" />
              Rehabilitatif
            </TabsTrigger>
          </TabsList>

          <TabsContent value="discussions" className="space-y-4">
            {posts.length === 0 ? (
              <Card>
                <CardContent className="text-center py-12">
                  <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">Belum ada diskusi</h3>
                  <p className="text-gray-600">Forum komunitas akan segera hadir</p>
                </CardContent>
              </Card>
            ) : (
              posts.map((post) => (
                <Card key={post.id} data-testid={`card-community-${post.id}`} className="hover:shadow-lg transition-shadow">
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <Badge className="bg-yellow-100 text-yellow-800">
                        <Users className="h-3 w-3 mr-1" />
                        Komunitas
                      </Badge>
                      <span className="text-sm text-gray-500">
                        {new Date(post.created_at).toLocaleDateString('id-ID')}
                      </span>
                    </div>
                    <CardTitle className="text-lg">{post.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-600 mb-4 line-clamp-3">
                      {post.body.slice(0, 200)}...
                    </p>
                    <div className="flex items-center gap-4 text-sm text-gray-500">
                      <div className="flex items-center gap-1">
                        <ThumbsUp className="h-4 w-4" />
                        {post.likes_count || 0} suka
                      </div>
                      <div className="flex items-center gap-1">
                        <MessageCircle className="h-4 w-4" />
                        {post.comments_count || 0} komentar
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </TabsContent>

          <TabsContent value="rehabilitation" className="space-y-4">
            {rehabilitationPosts.length === 0 ? (
              <Card>
                <CardContent className="text-center py-12">
                  <Heart className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">Konten rehabilitatif</h3>
                  <p className="text-gray-600">Artikel tentang pemulihan dan dukungan</p>
                </CardContent>
              </Card>
            ) : (
              rehabilitationPosts.map((post) => (
                <Link key={post.id} href={`/patient/education/${post.id}`}>
                  <Card data-testid={`card-rehabilitation-${post.id}`} className="hover:shadow-lg transition-shadow cursor-pointer">
                    <CardHeader className="pb-2">
                      <div className="flex items-center justify-between">
                        <Badge className="bg-purple-100 text-purple-800">
                          <Heart className="h-3 w-3 mr-1" />
                          Rehabilitatif
                        </Badge>
                        <span className="text-sm text-gray-500">
                          {new Date(post.created_at).toLocaleDateString('id-ID')}
                        </span>
                      </div>
                      <CardTitle className="text-lg">{post.title}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-gray-600 line-clamp-3">
                        {post.body.slice(0, 200)}...
                      </p>
                    </CardContent>
                  </Card>
                </Link>
              ))
            )}
          </TabsContent>
        </Tabs>

        {/* Support Resources */}
        <Card className="mt-6 bg-green-50 border-green-200">
          <CardHeader>
            <CardTitle className="text-green-800 flex items-center gap-2">
              <Heart className="h-5 w-5" />
              Dukungan & Motivasi
            </CardTitle>
          </CardHeader>
          <CardContent className="text-green-700 space-y-3">
            <div className="grid gap-3">
              <div className="flex items-start gap-3">
                <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                <div>
                  <p className="font-semibold">Ingat, Anda tidak sendirian!</p>
                  <p className="text-sm">Ribuan orang telah berhasil sembuh dari TB dan menjalani hidup normal.</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                <div>
                  <p className="font-semibold">Konsistensi adalah kunci</p>
                  <p className="text-sm">Minum obat secara teratur sesuai jadwal dokter adalah langkah terpenting menuju kesembuhan.</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                <div>
                  <p className="font-semibold">Hidup sehat, masa depan cerah</p>
                  <p className="text-sm">Dengan penanganan yang tepat, Anda dapat kembali beraktivitas normal dan meraih impian.</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
        {/* Floating Sihat Button */}
        <SihatButton />
      </div>
    </div>
  );
}