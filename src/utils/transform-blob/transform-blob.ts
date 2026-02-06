async function transformPatternBlobToImage(blobUrl: string) {
  const response = await fetch(blobUrl);
  const blob = await response.blob();

  const blobToStr = await blob.text();

  const imageUrlEncoded = window.btoa(blobToStr);

  return `data:image/svg+xml;base64,${imageUrlEncoded}`;
}

export default transformPatternBlobToImage;
