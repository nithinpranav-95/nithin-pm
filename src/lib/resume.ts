// The resume PDF lives at one fixed public address. The admin site replaces the
// file in place, so these links always serve the latest upload.
const pdfUrl =
  "https://vqscubrkdvyqohhtdpbk.supabase.co/storage/v1/object/public/case-images/resume/resume.pdf";
const fileName = "Nithin-Pranav-Resume.pdf";

export const RESUME_CONFIG = {
    // Google Drive Cloud Sync
  driveFileId: "1Cj_0Rvp6Y1glfDYczHt30U2QTxH3MRRG",
  driveViewUrl: "https://drive.google.com/file/d/1Cj_0Rvp6Y1glfDYczHt30U2QTxH3MRRG/view?usp=sharing",
  drivePreviewUrl: "https://drive.google.com/file/d/1Cj_0Rvp6Y1glfDYczHt30U2QTxH3MRRG/preview",
  driveDownloadUrl: "https://drive.google.com/uc?export=download&id=1Cj_0Rvp6Y1glfDYczHt30U2QTxH3MRRG",
  
  // Local fallback copy
  localPdfUrl: "/nithin-pranav-resume.pdf?v=20261214",
  fileName: "Nithin-Pranav-Resume.pdf",
};
