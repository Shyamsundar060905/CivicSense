import { useState } from 'react';
import type React from 'react';
import { useNavigate } from 'react-router-dom';
import { Camera, X } from 'lucide-react';
import { issueAPI } from '../api/apiClient';
import { MapPicker } from '../components/MapPicker';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { issueCategories } from '../lib/cityData';
import { getApiErrorMessage } from '../lib/apiError';

export const CreateIssue = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    location: '',
    category: '',
    priority: 'medium',
    latitude: undefined as number | undefined,
    longitude: undefined as number | undefined,
  });
  const [images, setImages] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLocationSelect = (lat: number, lng: number, address: string) => {
    setFormData((prev) => ({
      ...prev,
      latitude: lat,
      longitude: lng,
      location: address,
    }));
  };

  const handleImageUpload = async (files: FileList | null) => {
    if (!files?.length) return;
    const selectedFiles = Array.from(files).slice(0, 4 - images.length);
    const encoded = await Promise.all(
      selectedFiles.map(
        (file) =>
          new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result as string);
            reader.onerror = reject;
            reader.readAsDataURL(file);
          })
      )
    );
    setImages((current) => [...current, ...encoded].slice(0, 4));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!formData.category) {
      setError('Please select a category.');
      return;
    }

    if (!formData.location || !formData.latitude || !formData.longitude) {
      setError('Please pick a location on the map.');
      return;
    }

    setLoading(true);

    try {
      await issueAPI.createIssue({
        title: formData.title,
        description: formData.description,
        location: formData.location,
        category: formData.category,
        priority: formData.priority as 'low' | 'medium' | 'high',
        images,
        latitude: formData.latitude,
        longitude: formData.longitude,
      });
      navigate('/dashboard');
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to submit the report.'));
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">New report</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Tell us what's wrong and where it is.
          </p>
        </div>
        <Button
          type="button"
          variant="ghost"
          onClick={() => navigate('/dashboard')}
        >
          Cancel
        </Button>
      </div>

      <Card>
        <form onSubmit={handleSubmit}>
          <CardHeader>
            <CardTitle>Report details</CardTitle>
            <CardDescription>
              Add a short title, a description, and where it's happening.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-5">
            {error && (
              <div className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                {error}
              </div>
            )}

            <div className="grid gap-1.5">
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, title: e.target.value }))
                }
                required
                placeholder="e.g. Streetlight out at 3rd & Main"
              />
            </div>

            <div className="grid gap-1.5">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    description: e.target.value,
                  }))
                }
                required
                rows={4}
                placeholder="A few details — when you noticed it, who it affects, anything dangerous nearby."
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="grid gap-1.5">
                <Label htmlFor="category">Category</Label>
                <Select
                  value={formData.category}
                  onValueChange={(value) =>
                    setFormData((prev) => ({ ...prev, category: value }))
                  }
                >
                  <SelectTrigger id="category" className="w-full">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {issueCategories.map((cat) => (
                      <SelectItem key={cat.id} value={cat.id}>
                        {cat.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="priority">Priority</Label>
                <Select
                  value={formData.priority}
                  onValueChange={(value) =>
                    setFormData((prev) => ({ ...prev, priority: value }))
                  }
                >
                  <SelectTrigger id="priority" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Separator />

            <div className="grid gap-2">
              <Label className="flex items-center gap-2">
                <Camera className="size-4 text-muted-foreground" />
                Photos
                <span className="text-xs font-normal text-muted-foreground">
                  Up to 4
                </span>
              </Label>
              <label className="flex cursor-pointer flex-col items-center justify-center rounded-md border border-dashed bg-muted/30 px-6 py-8 text-center transition-colors hover:bg-muted/50">
                <span className="text-sm">Click to upload images</span>
                <span className="mt-1 text-xs text-muted-foreground">
                  JPG or PNG, up to 5 MB each
                </span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={(event) => handleImageUpload(event.target.files)}
                />
              </label>
              {images.length > 0 && (
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {images.map((image, index) => (
                    <div key={image} className="relative">
                      <img
                        src={image}
                        alt=""
                        className="h-24 w-full rounded-md object-cover"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setImages((current) =>
                            current.filter((_, idx) => idx !== index)
                          )
                        }
                        className="absolute right-1 top-1 grid size-6 place-items-center rounded-full bg-background/90 shadow-sm hover:bg-background"
                        aria-label="Remove photo"
                      >
                        <X className="size-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <Separator />

            <div className="grid gap-2">
              <Label>Location</Label>
              <MapPicker onLocationSelect={handleLocationSelect} />
              {formData.location && (
                <p className="text-xs text-muted-foreground">
                  {formData.location}
                </p>
              )}
            </div>
          </CardContent>
          <CardFooter className="justify-end gap-2 border-t">
            <Button
              type="button"
              variant="ghost"
              onClick={() => navigate('/dashboard')}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Submitting…' : 'Submit report'}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
};
