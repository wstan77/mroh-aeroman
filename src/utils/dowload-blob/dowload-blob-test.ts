import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';

import downloadBlob from './dowload-blob';

describe('downloadBlob', () => {
  let originalCreateObjectURL: typeof URL.createObjectURL;

  beforeAll(() => {
    originalCreateObjectURL = URL.createObjectURL;
    URL.createObjectURL = vi.fn().mockReturnValue('blob:http://localhost/test');
    URL.revokeObjectURL = vi.fn();
  });

  afterAll(() => {
    URL.createObjectURL = originalCreateObjectURL;
    URL.revokeObjectURL('blob:http://localhost/test');
  });

  it('should create an anchor element and trigger a download', () => {
    const createElementSpy = vi.spyOn(document, 'createElement');
    const createObjectURLSpy = vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:http://localhost/test');
    const appendChildSpy = vi.spyOn(document.body, 'appendChild');
    const removeChildSpy = vi.spyOn(document.body, 'removeChild');
    const clickSpy = vi.fn();

    const mockAnchor = document.createElement('a');

    mockAnchor.href = '';

    mockAnchor.download = '';
    mockAnchor.click = clickSpy;

    createElementSpy.mockReturnValue(mockAnchor);

    const blob = new Blob(['test content'], { type: 'text/csv' });
    const filename = 'test';

    downloadBlob(blob, filename, 'CSV');

    expect(createElementSpy).toHaveBeenCalledWith('a');
    expect(mockAnchor.href).toBe(URL.createObjectURL(blob));
    expect(mockAnchor.download).toBe(`${filename}.csv`);
    expect(appendChildSpy).toHaveBeenCalledWith(mockAnchor);
    expect(clickSpy).toHaveBeenCalled();
    expect(removeChildSpy).toHaveBeenCalledWith(mockAnchor);

    createElementSpy.mockRestore();
    appendChildSpy.mockRestore();
    createObjectURLSpy.mockRestore();
  });
});
