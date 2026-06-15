export async function uploadImageToIPFS(file) {
  if (!file) return null;

  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch("http://127.0.0.1:8000/api/upload-ipfs/", {
    method: "POST",
    body: formData,
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Upload IPFS thất bại: ${text}`);
  }

  const data = await res.json();
  return data.image_url;
}