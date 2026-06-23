/**
 * Google Drive REST API integration utility for siModArO V.1
 */

export async function saveToGoogleDrive(accessToken: string, filename: string, data: any) {
  // First, find if the file with this name already exists
  const query = `name='${filename.replace(/'/g, "\\'")}' and trashed = false`;
  const listUrl = `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(query)}&fields=files(id,name)`;
  const listRes = await fetch(listUrl, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });
  
  if (!listRes.ok) {
    throw new Error(`Gagal mencari file di Google Drive: ${listRes.statusText}`);
  }
  
  const listData = await listRes.json();
  const existingFile = listData.files && listData.files.length > 0 ? listData.files[0] : null;

  const metadata = {
    name: filename,
    mimeType: 'application/json',
  };

  const fileContent = JSON.stringify(data, null, 2);
  const boundary = '3d0f142b';
  const delimiter = `\r\n--${boundary}\r\n`;
  const closeDelimiter = `\r\n--${boundary}--`;

  const body = 
    delimiter +
    'Content-Type: application/json; charset=UTF-8\r\n\r\n' +
    JSON.stringify(metadata) +
    delimiter +
    'Content-Type: application/json\r\n\r\n' +
    fileContent +
    closeDelimiter;

  let url = 'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart';
  let method = 'POST';

  if (existingFile) {
    // Update existing file
    url = `https://www.googleapis.com/upload/drive/v3/files/${existingFile.id}?uploadType=multipart`;
    method = 'PATCH';
  }

  const res = await fetch(url, {
    method: method,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': `multipart/related; boundary=${boundary}`,
    },
    body: body,
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gagal menyimpan file ke Google Drive: ${res.status} ${errText || res.statusText}`);
  }

  return await res.json();
}

export async function loadFromGoogleDrive(accessToken: string, filename: string) {
  const query = `name='${filename.replace(/'/g, "\\'")}' and trashed = false`;
  const listUrl = `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(query)}&fields=files(id,name)`;
  const listRes = await fetch(listUrl, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });
  
  if (!listRes.ok) {
    throw new Error(`Gagal mencari file di Google Drive: ${listRes.statusText}`);
  }

  const listData = await listRes.json();
  const existingFile = listData.files && listData.files.length > 0 ? listData.files[0] : null;

  if (!existingFile) {
    throw new Error(`File '${filename}' tidak ditemukan di Google Drive Anda.`);
  }

  const contentUrl = `https://www.googleapis.com/drive/v3/files/${existingFile.id}?alt=media`;
  const contentRes = await fetch(contentUrl, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!contentRes.ok) {
    throw new Error(`Gagal membaca isi file dari Google Drive: ${contentRes.statusText}`);
  }

  return await contentRes.json();
}
