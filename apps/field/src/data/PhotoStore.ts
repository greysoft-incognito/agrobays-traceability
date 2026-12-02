import { Directory, File, Paths } from 'expo-file-system';
import { Platform } from 'react-native';

import { uuidv7 } from '@/lib/uuid';

/** Moves camera shots out of the cache so they outlive cleanups and stay viewable after upload. */
export class PhotoStore {
  async keep(uri: string): Promise<string> {
    if (Platform.OS === 'web') {
      return uri;
    }

    const folder = new Directory(Paths.document, 'photos');

    folder.create({ idempotent: true, intermediates: true });

    const target = new File(folder, `${uuidv7(Date.now())}.${PhotoStore.extension(uri)}`);

    await new File(uri).copy(target);

    return target.uri;
  }

  exists(uri: string): boolean {
    return Platform.OS === 'web' || new File(uri).exists;
  }

  private static extension(uri: string): string {
    const match = /\.(\w+)(?:\?.*)?$/.exec(uri);
    const extension = match?.[1].toLowerCase() ?? 'jpg';

    return ['jpg', 'jpeg', 'png', 'webp', 'heic'].includes(extension) ? extension : 'jpg';
  }
}
