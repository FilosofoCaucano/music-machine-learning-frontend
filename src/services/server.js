// The other two models of the thesis are too big for a browser. With the API running, start the page with
// VITE_API_URL=http://127.0.0.1:8000 and it will offer them too.
export const SERVER = import.meta.env.VITE_API_URL;

export async function askServer(file, model) {
  const form = new FormData();
  form.append('file', file, file.name || 'recording.webm');
  const upload = await fetch(`${SERVER}/api/upload/`, { method: 'POST', body: form });
  if (!upload.ok) throw new Error((await upload.json()).error);
  const { audio_id: id } = await upload.json();
  const answer = await fetch(`${SERVER}/api/identify/${id}/?model=${model}`);
  const body = await answer.json();
  if (!answer.ok) throw new Error(body.error);
  return body.probabilities;
}
