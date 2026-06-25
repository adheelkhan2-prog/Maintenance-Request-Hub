import { Timestamp } from "firebase/firestore";

export function exportToCSV(requests: any[], filename: string) {
  const headers = ["ID", "Title", "Category", "Priority", "Status", "Unit", "Tenant", "Assigned To", "Submitted", "Resolved", "Rating"];
  
  const escapeCSV = (val: any) => {
    if (val === null || val === undefined) return '""';
    const str = String(val);
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows = requests.map(req => {
    const submitted = req.createdAt?.toDate ? req.createdAt.toDate().toISOString() : "";
    const resolved = req.resolvedAt?.toDate ? req.resolvedAt.toDate().toISOString() : "";
    return [
      req.id,
      req.title,
      req.category,
      req.priority,
      req.status,
      req.unit,
      req.tenantName,
      req.assignedName,
      submitted,
      resolved,
      req.satisfactionRating || ""
    ].map(escapeCSV).join(",");
  });

  const csvContent = [headers.join(","), ...rows].join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", `${filename}.csv`);
  link.style.visibility = "hidden";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
