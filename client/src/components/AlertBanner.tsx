import React from "react";

interface AlertBannerProps {
  message: string;
  visible: boolean;
  type?: "info" | "warning" | "success";
}

export const AlertBanner: React.FC<AlertBannerProps> = ({ message, visible, type = "info" }) => {
  if (!visible || !message) return null;

  const styles: Record<string, string> = {
    info: "bg-blue-50 border-blue-200 text-blue-700",
    warning: "bg-yellow-50 border-yellow-200 text-yellow-700",
    success: "bg-green-50 border-green-200 text-green-700",
  };

  return (
    <div className={`rounded-md border p-3 text-sm ${styles[type]}`}>
      {message}
    </div>
  );
};