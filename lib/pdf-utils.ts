import { PDFDocument, rgb, StandardFonts } from "pdf-lib";

interface SubmissionData {
  id: string;
  jenisSurat: string;
  tanggal: string;
  status: string;
  tujuan: string;
  nama: string;
  nim: string;
}

export async function generateLetterPdf(submission: SubmissionData): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();
  
  // A4 size: 595.276 x 841.89 points
  const page = pdfDoc.addPage([595.28, 841.89]);
  const { width, height } = page.getSize();
  
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  
  // 1. Kop Surat (Header)
  page.drawText("UNIVERSITAS MUHAMMADIYAH PONTIANAK", {
    x: 50,
    y: height - 60,
    size: 16,
    font: fontBold,
    color: rgb(0.08, 0.18, 0.36), // Deep Navy Blue
  });
  
  page.drawText("FAKULTAS TEKNIK - PROGRAM STUDI INFORMATIKA", {
    x: 50,
    y: height - 76,
    size: 9,
    font: fontBold,
    color: rgb(0.3, 0.3, 0.3),
  });
  
  page.drawText("Jl. Jenderal Ahmad Yani No. 111, Pontianak Tenggara, Kalimantan Barat", {
    x: 50,
    y: height - 90,
    size: 8,
    font: font,
    color: rgb(0.5, 0.5, 0.5),
  });
  
  page.drawText("Email: info@unmuhpnk.ac.id | Website: https://unmuhpnk.ac.id", {
    x: 50,
    y: height - 100,
    size: 8,
    font: font,
    color: rgb(0.5, 0.5, 0.5),
  });
  
  // Draw Kop Surat Divider Lines
  page.drawLine({
    start: { x: 50, y: height - 110 },
    end: { x: width - 50, y: height - 110 },
    thickness: 2,
    color: rgb(0.08, 0.18, 0.36),
  });
  
  page.drawLine({
    start: { x: 50, y: height - 114 },
    end: { x: width - 50, y: height - 114 },
    thickness: 0.5,
    color: rgb(0.08, 0.18, 0.36),
  });
  
  // 2. Judul Surat
  const title = submission.jenisSurat.toUpperCase();
  page.drawText(title, {
    x: 50,
    y: height - 150,
    size: 13,
    font: fontBold,
    color: rgb(0.1, 0.1, 0.1),
  });
  
  const serialNumber = `Nomor: ${submission.id}/A.6/FI-UM/2026`;
  page.drawText(serialNumber, {
    x: 50,
    y: height - 165,
    size: 9,
    font: font,
    color: rgb(0.3, 0.3, 0.3),
  });
  
  // 3. Pembuka Surat
  let currentY = height - 210;
  page.drawText("Yang bertanda tangan di bawah ini, Ketua Program Studi Informatika", {
    x: 50,
    y: currentY,
    size: 10.5,
    font: font,
    color: rgb(0.15, 0.15, 0.15),
  });
  
  currentY -= 15;
  page.drawText("Fakultas Teknik Universitas Muhammadiyah Pontianak menerangkan bahwa:", {
    x: 50,
    y: currentY,
    size: 10.5,
    font: font,
    color: rgb(0.15, 0.15, 0.15),
  });
  
  // 4. Detail Mahasiswa (Table / List)
  currentY -= 35;
  const col1X = 70;
  const col2X = 180;
  
  page.drawText("Nama Lengkap", { x: col1X, y: currentY, size: 10.5, font: fontBold });
  page.drawText(`:   ${submission.nama}`, { x: col2X, y: currentY, size: 10.5, font });
  
  currentY -= 20;
  page.drawText("NIM", { x: col1X, y: currentY, size: 10.5, font: fontBold });
  page.drawText(`:   ${submission.nim}`, { x: col2X, y: currentY, size: 10.5, font });
  
  currentY -= 20;
  page.drawText("Program Studi", { x: col1X, y: currentY, size: 10.5, font: fontBold });
  page.drawText(":   Informatika", { x: col2X, y: currentY, size: 10.5, font });
  
  currentY -= 20;
  page.drawText("Fakultas", { x: col1X, y: currentY, size: 10.5, font: fontBold });
  page.drawText(":   Teknik", { x: col2X, y: currentY, size: 10.5, font });
  
  currentY -= 20;
  page.drawText("Keperluan", { x: col1X, y: currentY, size: 10.5, font: fontBold });
  page.drawText(`:   ${submission.tujuan || "Administrasi akademik mahasiswa"}`, { x: col2X, y: currentY, size: 10.5, font });
  
  // 5. Isi Deskripsi Utama (Menyesuaikan dengan Jenis Surat)
  currentY -= 40;
  page.drawText("Adalah benar yang bersangkutan merupakan mahasiswa aktif program studi", {
    x: 50,
    y: currentY,
    size: 10.5,
    font: font,
  });
  
  currentY -= 15;
  page.drawText("Informatika Universitas Muhammadiyah Pontianak pada semester berjalan.", {
    x: 50,
    y: currentY,
    size: 10.5,
    font: font,
  });
  
  currentY -= 20;
  page.drawText("Demikian surat keterangan ini kami terbitkan dengan penuh tanggung jawab", {
    x: 50,
    y: currentY,
    size: 10.5,
    font: font,
  });
  
  currentY -= 15;
  page.drawText("agar dapat dipergunakan sebagaimana mestinya.", {
    x: 50,
    y: currentY,
    size: 10.5,
    font: font,
  });
  
  // 6. Bagian Tanda Tangan
  currentY -= 70;
  const signX = width - 230;
  
  page.drawText(`Pontianak, ${submission.tanggal}`, {
    x: signX,
    y: currentY,
    size: 10.5,
    font: font,
  });
  
  currentY -= 15;
  page.drawText("Ketua Program Studi Informatika,", {
    x: signX,
    y: currentY,
    size: 10.5,
    font: fontBold,
    color: rgb(0.1, 0.1, 0.1),
  });
  
  // Visual stamp placeholder
  currentY -= 55;
  page.drawText("[ TTD & CAP PRODI ]", {
    x: signX + 15,
    y: currentY + 15,
    size: 9,
    font: font,
    color: rgb(0.3, 0.5, 0.8), // Light blue for signature/stamp feel
  });
  
  // Underline signature line
  page.drawText("Drs. H. M. Yusuf, M.T.", {
    x: signX,
    y: currentY - 10,
    size: 10.5,
    font: fontBold,
  });
  
  page.drawText("NIDN. 1122097701", {
    x: signX,
    y: currentY - 22,
    size: 9,
    font: font,
    color: rgb(0.4, 0.4, 0.4),
  });
  
  const pdfBytes = await pdfDoc.save();
  return pdfBytes;
}
