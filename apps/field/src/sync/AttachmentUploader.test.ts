import type { Attachment } from '@/data/AttachmentRepository';
import { AttachmentUploader } from './AttachmentUploader';
import { ApiError, type FieldApi } from './types';

class FakeQueue {
  constructor(public items: Attachment[]) {}

  async nextToUpload(limit: number) {
    return this.items.filter((item) => item.state === 'queued').slice(0, limit);
  }

  async markUploaded(id: string) {
    this.find(id).state = 'uploaded';
  }

  async markFailed(id: string, error: string, rejected: boolean) {
    Object.assign(this.find(id), { error, state: rejected ? 'rejected' : 'queued' });
  }

  private find(id: string) {
    return this.items.find((item) => item.id === id)!;
  }
}

const attachment = (id: string): Attachment => ({
  id,
  event_id: `event-${id}`,
  uri: `file:///photos/${id}.jpg`,
  mime: 'image/jpeg',
  state: 'queued',
  attempts: 0,
  error: null,
  created_at: '2026-12-01T10:00:00Z',
  uploaded_at: null,
});

const api = (upload: FieldApi['uploadAttachment']) => ({ uploadAttachment: upload }) as FieldApi;

describe('AttachmentUploader', () => {
  it('uploads every queued photo across batches', async () => {
    const queue = new FakeQueue(['a', 'b', 'c'].map(attachment));
    const upload = jest.fn().mockResolvedValue(undefined);
    const uploader = new AttachmentUploader(api(upload), queue, () => true, 2);

    expect(await uploader.run('token', 'device')).toBe(3);
    expect(upload).toHaveBeenCalledWith('token', 'device', {
      id: 'a',
      event_id: 'event-a',
      uri: 'file:///photos/a.jpg',
      mime: 'image/jpeg',
    });
    expect(queue.items.every((item) => item.state === 'uploaded')).toBe(true);
  });

  it('sets aside photos the server will never take and carries on', async () => {
    const queue = new FakeQueue(['a', 'b'].map(attachment));
    const upload = jest
      .fn()
      .mockRejectedValueOnce(new ApiError('Different file', 409))
      .mockResolvedValue(undefined);

    await new AttachmentUploader(api(upload), queue, () => true).run('token', 'device');

    expect(queue.items.map((item) => item.state)).toEqual(['rejected', 'uploaded']);
  });

  it('keeps the photo queued and stops when the upload can be retried', async () => {
    const queue = new FakeQueue(['a', 'b'].map(attachment));
    const upload = jest.fn().mockRejectedValue(new ApiError('Could not reach the server', 0));
    const uploader = new AttachmentUploader(api(upload), queue, () => true);

    await expect(uploader.run('token', 'device')).rejects.toThrow('Could not reach');
    expect(upload).toHaveBeenCalledTimes(1);
    expect(queue.items.map((item) => item.state)).toEqual(['queued', 'queued']);
  });

  it('sets aside photos missing from the phone without uploading them', async () => {
    const queue = new FakeQueue([attachment('a')]);
    const upload = jest.fn();

    await new AttachmentUploader(api(upload), queue, () => false).run('token', 'device');

    expect(upload).not.toHaveBeenCalled();
    expect(queue.items[0].state).toBe('rejected');
  });
});
