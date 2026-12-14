// The resume PDF lives at one fixed public address. The admin site replaces the
// file in place, so these links always serve the latest upload.
const pdfUrl =
  "https://vqscubrkdvyqohhtdpbk.supabase.co/storage/v1/object/public/case-images/resume/resume.pdf";
const fileName = "Nithin-Pranav-Resume.pdf";

export const RESUME_CONFIG = {
  pdfUrl,
  downloadUrl: `${pdfUrl}?download=${fileName}`,
  fileName,
};
