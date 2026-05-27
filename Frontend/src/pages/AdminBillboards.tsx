import { useEffect, useState } from "react";
import { Image, Plus, Trash } from "lucide-react";
import { AdminHeader } from "@/components/AdminHeader";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  createBillboardImage,
  deleteBillboardImage,
  getBillboardImages,
  updateBillboardImage,
} from "@/api/adminApi";
import type { AuthUser, BillboardImage, BillboardStatus } from "@/types";

export default function AdminBillboards() {
  const storedUser = localStorage.getItem("habitquest_user");
  const authUser: AuthUser | null = storedUser ? JSON.parse(storedUser) : null;

  const [billboards, setBillboards] = useState<BillboardImage[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [linkUrl, setLinkUrl] = useState("");
  const [displayOrder, setDisplayOrder] = useState("0");
  const [isCreating, setIsCreating] = useState(false);

  useEffect(() => {
    async function loadBillboards() {
      try {
        const data = await getBillboardImages();
        setBillboards(data);
      } catch (error) {
        console.error("Failed to load billboard images:", error);
      } finally {
        setIsLoading(false);
      }
    }

    loadBillboards();
  }, []);

  const handleCreateBillboard = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim() || !imageUrl.trim()) {
      alert("Title and image URL are required.");
      return;
    }

    setIsCreating(true);

    try {
      const newBillboard = await createBillboardImage({
        title: title.trim(),
        subtitle: subtitle.trim() || null,
        image_url: imageUrl.trim(),
        link_url: linkUrl.trim() || null,
        status: "active",
        display_order: displayOrder ? Number(displayOrder) : 0,
      });

      setBillboards((prev) => [newBillboard, ...prev]);

      setTitle("");
      setSubtitle("");
      setImageUrl("");
      setLinkUrl("");
      setDisplayOrder("0");

      alert("Billboard image created successfully.");
    } catch (error) {
      console.error("Failed to create billboard image:", error);
      alert("Failed to create billboard image.");
    } finally {
      setIsCreating(false);
    }
  };

  const handleToggleStatus = async (billboard: BillboardImage) => {
    const nextStatus: BillboardStatus =
      billboard.status === "active" ? "inactive" : "active";

    try {
      const updatedBillboard = await updateBillboardImage(billboard.id, {
        status: nextStatus,
      });

      setBillboards((prev) =>
        prev.map((item) =>
          item.id === billboard.id ? updatedBillboard : item
        )
      );
    } catch (error) {
      console.error("Failed to update billboard status:", error);
      alert("Failed to update billboard status.");
    }
  };

  const handleDeleteBillboard = async (billboardId: number) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this billboard image?"
    );

    if (!confirmed) return;

    try {
      await deleteBillboardImage(billboardId);

      setBillboards((prev) =>
        prev.filter((billboard) => billboard.id !== billboardId)
      );

      alert("Billboard image deleted.");
    } catch (error) {
      console.error("Failed to delete billboard image:", error);
      alert("Failed to delete billboard image.");
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <AdminHeader/>

      <main className="container px-4 py-8">
        <section className="mb-8 animate-fade-in">
          <h1 className="font-display text-3xl md:text-4xl font-bold">
            Billboard Images
          </h1>

          <p className="text-muted-foreground mt-2 font-medium">
            Manage homepage carousel/banner images for HabitQuest.
          </p>

          {isLoading && (
            <p className="text-sm text-muted-foreground mt-2 font-bold">
              Loading billboards...
            </p>
          )}
        </section>

        <section className="mb-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Plus className="w-5 h-5" />
                Create Billboard Image
              </CardTitle>
            </CardHeader>

            <CardContent>
              <form
                onSubmit={handleCreateBillboard}
                className="grid md:grid-cols-2 gap-4"
              >
                <div className="space-y-2">
                  <Label className="font-bold">Title</Label>
                  <Input
                    placeholder="e.g., Summer Challenge Banner"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    disabled={isCreating}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label className="font-bold">Display Order</Label>
                  <Input
                    type="number"
                    min="0"
                    placeholder="0"
                    value={displayOrder}
                    onChange={(e) => setDisplayOrder(e.target.value)}
                    disabled={isCreating}
                  />
                </div>

                <div className="space-y-2 md:col-span-2">
                  <Label className="font-bold">Subtitle optional</Label>
                  <Input
                    placeholder="e.g., Build habits and earn rewards"
                    value={subtitle}
                    onChange={(e) => setSubtitle(e.target.value)}
                    disabled={isCreating}
                  />
                </div>

                <div className="space-y-2 md:col-span-2">
                  <Label className="font-bold">Image URL</Label>
                  <Input
                    placeholder="https://example.com/banner.png"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    disabled={isCreating}
                    required
                  />
                </div>

                <div className="space-y-2 md:col-span-2">
                  <Label className="font-bold">Link URL optional</Label>
                  <Input
                    placeholder="https://example.com"
                    value={linkUrl}
                    onChange={(e) => setLinkUrl(e.target.value)}
                    disabled={isCreating}
                  />
                </div>

                <div className="md:col-span-2">
                  <Button
                    type="submit"
                    variant="gradient"
                    disabled={isCreating || !title.trim() || !imageUrl.trim()}
                  >
                    {isCreating ? "Creating..." : "Create Billboard"}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </section>

        <section className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {billboards.map((billboard, index) => (
            <Card
              key={billboard.id}
              className="animate-fade-in"
              style={{ animationDelay: `${index * 80}ms` }}
            >
              <CardHeader>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <CardTitle className="text-lg">
                      {billboard.title}
                    </CardTitle>

                    {billboard.subtitle && (
                      <p className="text-sm text-muted-foreground font-medium mt-1">
                        {billboard.subtitle}
                      </p>
                    )}
                  </div>

                  <Badge variant="outline">{billboard.status}</Badge>
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                <img
                  src={billboard.image_url}
                  alt={billboard.title}
                  className="w-full h-40 object-cover rounded-xl border-2 border-border"
                />

                <div className="text-sm text-muted-foreground font-medium space-y-1">
                  <p>
                    Display Order:{" "}
                    {billboard.display_order ?? billboard.sort_order ?? 0}
                  </p>

                  <p className="break-all">
                    Link: {billboard.link_url || "No link"}
                  </p>

                  {billboard.starts_at && (
                    <p>Starts At: {billboard.starts_at}</p>
                  )}

                  {billboard.ends_at && <p>Ends At: {billboard.ends_at}</p>}
                </div>

                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => handleToggleStatus(billboard)}
                  >
                    {billboard.status === "active"
                      ? "Deactivate"
                      : "Activate"}
                  </Button>

                  <Button
                    type="button"
                    size="sm"
                    variant="destructive"
                    className="gap-2"
                    onClick={() => handleDeleteBillboard(billboard.id)}
                  >
                    <Trash className="w-4 h-4" />
                    Delete
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}

          {!isLoading && billboards.length === 0 && (
            <Card>
              <CardContent className="p-6 flex items-center gap-3">
                <Image className="w-5 h-5 text-muted-foreground" />
                <p className="text-muted-foreground font-medium">
                  No billboard images found.
                </p>
              </CardContent>
            </Card>
          )}
        </section>
      </main>
    </div>
  );
}