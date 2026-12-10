import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Loader2, Upload, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import MealImage from '@/components/meals/MealImage';

export default function MealImageUpload({ value, name, onChange }) {
  const [uploading, setUploading] = useState(false);

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadPublicFile({ file });
      onChange(file_url);
    } catch (error) {
      toast.error('The photo could not be uploaded. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="flex items-center gap-4">
      <MealImage src={value} alt={name} className="w-24 h-24 object-cover rounded-lg flex-shrink-0" />
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" disabled={uploading} asChild>
          <label className="cursor-pointer">
            {uploading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Upload className="w-4 h-4 mr-2" />}
            {value ? 'Replace photo' : 'Upload photo'}
            <input type="file" accept="image/*" className="hidden" onChange={handleFile} disabled={uploading} />
          </label>
        </Button>
        {value && (
          <Button type="button" variant="ghost" onClick={() => onChange('')}>
            <Trash2 className="w-4 h-4 mr-2" />
            Remove
          </Button>
        )}
      </div>
    </div>
  );
}