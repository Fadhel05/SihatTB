import { useQuery } from "@tanstack/react-query";
import { useParams, Link } from "wouter";
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkSmartypants from 'remark-smartypants';
import remarkBreaks from 'remark-breaks';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BackButton } from "@/components/back-button";
import { Heart, Shield, BookOpen, Users, Calendar } from "lucide-react";
import { polishIndonesianText } from '@/lib/polishIndonesianText';

interface EducationPost {
  id: string;
  title: string;
  body: string;
  category: "promotif" | "preventif" | "kuratif" | "rehabilitatif" | "community";
  cover_url?: string;
  created_at: Date;
  author_id?: string;
}

const categoryConfig = {
  promotif: { icon: Heart, label: "Promotif", color: "bg-green-100 text-green-800" },
  preventif: { icon: Shield, label: "Preventif", color: "bg-blue-100 text-blue-800" },
  kuratif: { icon: BookOpen, label: "Kuratif", color: "bg-red-100 text-red-800" },
  rehabilitatif: { icon: Users, label: "Rehabilitatif", color: "bg-purple-100 text-purple-800" },
  community: { icon: Users, label: "Komunitas", color: "bg-yellow-100 text-yellow-800" },
};

export default function EducationDetail() {
  const { id } = useParams();

  const { data: post, isLoading, error } = useQuery({
    queryKey: [`/api/education/${id}`],
    queryFn: async () => {
      const response = await fetch(`/api/education/${id}`);
      if (!response.ok) throw new Error("Failed to fetch education post");
      return response.json() as Promise<EducationPost>;
    },
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-sihat-blue border-t-transparent rounded-full"></div>
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-sihat-blue to-sihat-teal p-4">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center gap-4 mb-6">
            <BackButton fallbackPath="/patient/education" variant="white" />
          </div>
          <Card>
            <CardContent className="text-center py-12">
              <BookOpen className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h2 className="text-xl font-semibold mb-2">Artikel tidak ditemukan</h2>
              <p className="text-gray-600">Artikel yang Anda cari tidak tersedia.</p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const categoryInfo = categoryConfig[post.category];
  const Icon = categoryInfo.icon;

  return (
    <div className="min-h-screen bg-gradient-to-br from-sihat-blue to-sihat-teal p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <BackButton fallbackPath="/patient/education" variant="white" />
          <div>
            <h1 className="text-2xl font-bold text-white">Edukasi Kesehatan</h1>
            <p className="text-white/80">Detail artikel</p>
          </div>
        </div>

        {/* Article Content */}
        <Card>
          {post.cover_url && (
            <div className="aspect-video bg-gray-100 rounded-t-lg overflow-hidden">
              <img 
                src={post.cover_url} 
                alt={post.title}
                className="w-full h-full object-cover"
              />
            </div>
          )}
          <CardHeader>
            <div className="flex items-center gap-2 mb-4">
              <Badge className={categoryInfo.color}>
                <Icon className="h-3 w-3 mr-1" />
                {categoryInfo.label}
              </Badge>
              <div className="flex items-center gap-1 text-sm text-gray-500">
                <Calendar className="h-3 w-3" />
                {new Date(post.created_at).toLocaleDateString('id-ID', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </div>
            </div>
            <CardTitle className="text-2xl leading-tight">{post.title}</CardTitle>
          </CardHeader>
          <CardContent>
            <article 
              data-testid="article-content"
              className="prose prose-slate max-w-none prose-p:my-2 prose-li:my-1 prose-h3:mt-4 prose-h3:mb-2 prose-ul:my-3 prose-ol:my-3"
            >
              <ReactMarkdown 
                remarkPlugins={[remarkGfm, remarkSmartypants, remarkBreaks]}
              >
                {polishIndonesianText(post.body)}
              </ReactMarkdown>
            </article>
          </CardContent>
        </Card>

        {/* Back Button */}
        <div className="mt-6 text-center">
          <Link href="/patient/education">
            <Button className="bg-white text-sihat-blue hover:bg-gray-50 hover:text-sihat-dark-blue min-h-[44px] shadow-lg hover:shadow-xl transition-all duration-200 px-6">
              Kembali ke Daftar Artikel
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}