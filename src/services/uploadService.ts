import { api } from '@/lib/api';
import { ApiResponse, UploadResult } from '@/types/api';

export const uploadService = {
  async uploadFile(file: File): Promise<UploadResult> {
    const formData = new FormData();
    formData.append('file', file);

    const res = await api.post<ApiResponse<UploadResult>>('/v1/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return res.data.data;
  },

  async deleteFile(publicId: string, resourceType: 'image' | 'video' = 'image'): Promise<void> {
    await api.delete(`/v1/upload/${encodeURIComponent(publicId)}`, {
      params: { resourceType }
    });
  }
};
