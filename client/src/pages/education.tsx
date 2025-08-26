import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BackButton } from "@/components/back-button";
import { SihatFab } from "@/components/SihatFab";
import { Search, BookOpen, Heart, Shield, Users } from "lucide-react";

interface EducationPost {
  id: string;
  title: string;
  body: string;
  category: "promotif" | "preventif" | "kuratif" | "rehabilitatif" | "community" | "islamic";
  cover_url?: string;
  created_at: Date;
}

const categoryConfig = {
  promotif: { icon: Heart, label: "Promotif", color: "bg-green-100 text-green-800" },
  preventif: { icon: Shield, label: "Preventif", color: "bg-blue-100 text-blue-800" },
  kuratif: { icon: BookOpen, label: "Kuratif", color: "bg-red-100 text-red-800" },
  rehabilitatif: { icon: Users, label: "Rehabilitatif", color: "bg-purple-100 text-purple-800" },
  islamic: { icon: Heart, label: "Islam & Kesehatan", color: "bg-emerald-100 text-emerald-800" },
  community: { icon: Users, label: "Komunitas", color: "bg-yellow-100 text-yellow-800" },
};

export default function Education() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  const { data: posts = [], isLoading } = useQuery({
    queryKey: ["/api/education", selectedCategory],
    queryFn: async () => {
      const url = selectedCategory === "all" 
        ? "/api/education" 
        : `/api/education?category=${selectedCategory}`;
      const response = await fetch(url);
      if (!response.ok) throw new Error("Failed to fetch education posts");
      return response.json() as Promise<EducationPost[]>;
    },
  });

  // Islamic education content from pilot study
  const islamicContent = [
    {
      id: 'doa-kesehatan',
      title: 'Doa Kesehatan dalam Islam',
      category: 'islamic' as const,
      body: '"Allahumma \'afini fi badani, Allahumma \'afini fi sam\'i, Allahumma \'afini fi bashari" - Ya Allah, sehatkan tubuhku, Ya Allah sehatkan pendengaranku, Ya Allah sehatkan penglihatanku. Islam mengajarkan pentingnya menjaga kesehatan sebagai amanah dari Allah SWT.',
      cover_url: null,
      created_at: new Date(),
    },
    {
      id: 'hikmah-sakit',
      title: 'Hikmah Sakit dalam Al-Quran',
      category: 'islamic' as const,
      body: '"Dan barangsiapa bertakwa kepada Allah niscaya Allah mengadakan baginya jalan keluar" (QS. At-Talaq: 2). Sakit adalah ujian dan juga cara Allah membersihkan dosa-dosa kita. Bersabar dalam menghadapi penyakit adalah bagian dari ibadah.',
      cover_url: null,
      created_at: new Date(),
    },
    {
      id: 'kebersihan-hadits',
      title: 'Menjaga Kebersihan Menurut Hadits',
      category: 'islamic' as const,
      body: '"Kebersihan adalah sebagian dari iman" (HR. Muslim). Rasulullah SAW sangat menekankan pentingnya kebersihan, termasuk mencuci tangan, menjaga kebersihan rumah, dan menghindari tempat yang kotor untuk mencegah penyakit.',
      cover_url: null,
      created_at: new Date(),
    },
    {
      id: 'ruqyah-kesembuhan',
      title: 'Ruqyah untuk Kesembuhan',
      category: 'islamic' as const,
      body: 'Al-Fatihah dan ayat Kursi dapat dibaca sebagai ruqyah untuk kesembuhan. "Dan Kami turunkan dari Al-Quran suatu yang menjadi penawar dan rahmat bagi orang-orang yang beriman" (QS. Al-Isra: 82).',
      cover_url: null,
      created_at: new Date(),
    },
    {
      id: 'puasa-kesehatan',
      title: 'Puasa dan Kesehatan',
      category: 'islamic' as const,
      body: '"Berpuasalah, niscaya kamu sehat" (HR. Ahmad). Puasa memiliki banyak manfaat kesehatan termasuk detoksifikasi tubuh, meningkatkan imunitas, dan membantu proses penyembuhan.',
      cover_url: null,
      created_at: new Date(),
    }
  ];

  // Combine posts with Islamic content
  const allContent = selectedCategory === 'islamic' ? islamicContent : 
    selectedCategory === 'all' ? [...posts, ...islamicContent] : posts;
  
  const filteredPosts = allContent.filter(post =>
    post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    post.body.toLowerCase().includes(searchQuery.toLowerCase())
  );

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
          <BackButton fallbackPath="/patient" variant="white" />
          <div>
            <h1 className="text-2xl font-bold text-white">Edukasi Kesehatan</h1>
            <p className="text-white/80">Pelajari tentang tuberkulosis dan kesehatan Anda</p>
          </div>
        </div>

        {/* Search */}
        <div className="relative mb-6">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <Input
            data-testid="input-search"
            placeholder="Cari artikel edukasi..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 bg-white"
          />
        </div>

        {/* Category Tabs */}
        <Tabs value={selectedCategory} onValueChange={setSelectedCategory} className="mb-6">
          <TabsList className="grid w-full grid-cols-6 bg-white/20 backdrop-blur-sm">
            <TabsTrigger value="all" className="text-white data-[state=active]:bg-white data-[state=active]:text-sihat-blue text-xs">
              Semua
            </TabsTrigger>
            <TabsTrigger value="promotif" className="text-white data-[state=active]:bg-white data-[state=active]:text-sihat-blue text-xs">
              Promotif
            </TabsTrigger>
            <TabsTrigger value="preventif" className="text-white data-[state=active]:bg-white data-[state=active]:text-sihat-blue text-xs">
              Preventif
            </TabsTrigger>
            <TabsTrigger value="kuratif" className="text-white data-[state=active]:bg-white data-[state=active]:text-sihat-blue text-xs">
              Kuratif
            </TabsTrigger>
            <TabsTrigger value="rehabilitatif" className="text-white data-[state=active]:bg-white data-[state=active]:text-sihat-blue text-xs">
              Rehabilitatif
            </TabsTrigger>
            <TabsTrigger value="islamic" className="text-white data-[state=active]:bg-white data-[state=active]:text-sihat-blue text-xs">
              Islam
            </TabsTrigger>
          </TabsList>
        </Tabs>

        {/* Articles Grid */}
        <div className="grid gap-4 md:grid-cols-2">
          {filteredPosts.map((post) => {
            const categoryInfo = categoryConfig[post.category];
            const Icon = categoryInfo.icon;

            return (
              <Link key={post.id} href={`/patient/education/${post.id}`}>
                <Card data-testid={`card-post-${post.id}`} className="h-full hover:shadow-lg transition-shadow cursor-pointer">
                  {post.cover_url && (
                    <div className="aspect-video bg-gray-100 rounded-t-lg overflow-hidden">
                      <img 
                        src={post.cover_url} 
                        alt={post.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  <CardHeader className="pb-2">
                    <div className="flex items-center gap-2 mb-2">
                      <Badge className={categoryInfo.color}>
                        <Icon className="h-3 w-3 mr-1" />
                        {categoryInfo.label}
                      </Badge>
                    </div>
                    <CardTitle className="text-lg line-clamp-2">{post.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <CardDescription className="line-clamp-3 text-sm">
                      {post.body.slice(0, 150)}...
                    </CardDescription>
                    <div className="mt-4 text-xs text-gray-500">
                      {new Date(post.created_at).toLocaleDateString('id-ID')}
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>

        {filteredPosts.length === 0 && (
          <div className="text-center py-12">
            <BookOpen className="h-12 w-12 text-white/60 mx-auto mb-4" />
            <p className="text-white/80 text-lg">Tidak ada artikel yang ditemukan</p>
            <p className="text-white/60">Coba ubah kata kunci pencarian atau kategori</p>
          </div>
        )}
        {/* Floating Sihat Button */}
        <SihatFab />
      </div>
    </div>
  );
}