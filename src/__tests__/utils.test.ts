import { isAllowedFormat, validateFile, isValidUrl } from '../components/VideoUploader/utils';

function makeFile(name: string, type: string, size: number): File {
  const blob = new Blob([new Uint8Array(size)], { type });
  return new File([blob], name, { type });
}

test('allowed formats', () => {
  expect(isAllowedFormat('video.mp4')).toBe(true);
  expect(isAllowedFormat('video.mkv')).toBe(true);
  expect(isAllowedFormat('video.txt')).toBe(false);
});

test('file validation size/type', () => {
  expect(validateFile(makeFile('a.mp4', 'video/mp4', 100))).toBeNull();
  expect(validateFile(makeFile('a.txt', 'text/plain', 100))).toBe('Unsupported format');
});

test('url validation', () => {
  expect(isValidUrl('https://example.com/x.mp4')).toBe(true);
  expect(isValidUrl('ftp://example.com')).toBe(false);
  expect(isValidUrl('notaurl')).toBe(false);
});


