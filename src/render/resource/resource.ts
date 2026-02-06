// eslint-disable-next-line import/extensions
import flagUrl from 'assets/icons/flag.svg';

type LoadedResource<T> = {
  loaded: true;
  data: T;
};

type PendingResource = {
  loaded: false;
  loading: boolean;
  loadCount: number;
};

type ManagedResource<T> = LoadedResource<T> | PendingResource;

class ResourceManage {
  private readonly _image = new Map<string, ManagedResource<HTMLImageElement>>();

  constructor() {
    this.getBitmapByUrl(flagUrl);
  }

  private async loadImage(url: string): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
      const img = new Image();

      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('Failed to load image'));

      img.src = url;
    });
  }

  private async fetchImageBitmap(imageUrl: string, resource: PendingResource): Promise<void> {
    resource.loading = true;
    resource.loadCount++;

    if (resource.loadCount > 3) {
      return;
    }

    try {
      const img = await this.loadImage(imageUrl);

      this._image.set(imageUrl, { loaded: true, data: img });
    } catch {
      resource.loading = false;
    }
  }

  public getBitmapByUrl(url: string): HTMLImageElement | null {
    const resource = this._image.get(url);

    if (!resource) {
      const next: PendingResource = { loaded: false, loading: true, loadCount: 0 };

      this._image.set(url, next);
      this.fetchImageBitmap(url, next);

      return null;
    }

    if (resource.loaded) {
      return resource.data;
    }

    // If resource failed to load after 3 attempts, use fallback
    if (resource.loadCount > 3) {
      const fallbackResource = this._image.get(flagUrl);

      if (!fallbackResource) {
        const next: PendingResource = { loaded: false, loading: true, loadCount: 0 };

        this._image.set(flagUrl, next);
        this.fetchImageBitmap(flagUrl, next);

        return null;
      }

      if (fallbackResource.loaded) {
        return fallbackResource.data;
      }

      // If fallback is still loading or failed, return null
      return null;
    }

    return null;
  }
}

export const resourceManager = new ResourceManage();
