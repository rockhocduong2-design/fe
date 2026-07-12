export const getPermissionBadgeStyle = (slug: string, isChecked: boolean) => {
  if (!isChecked) {
    return 'bg-slate-100 border-slate-200 text-slate-400 hover:bg-slate-200/60 opacity-70';
  }

  const lowerSlug = slug.toLowerCase();
  
  // 🔵 Xem / Read
  if (lowerSlug.includes('view') || lowerSlug.includes('read') || lowerSlug.includes('get')) {
    return 'bg-blue-50 border-blue-400 text-blue-700 font-bold shadow-xs ring-1 ring-blue-300';
  }
  // 🟢 Thêm / Create
  if (lowerSlug.includes('create') || lowerSlug.includes('add') || lowerSlug.includes('post')) {
    return 'bg-emerald-50 border-emerald-400 text-emerald-700 font-bold shadow-xs ring-1 ring-emerald-300';
  }
  // 🟡 Sửa / Update
  if (lowerSlug.includes('update') || lowerSlug.includes('edit') || lowerSlug.includes('put')) {
    return 'bg-amber-50 border-amber-400 text-amber-700 font-bold shadow-xs ring-1 ring-amber-300';
  }
  // 🔴 Xóa / Delete
  if (lowerSlug.includes('delete') || lowerSlug.includes('remove') || lowerSlug.includes('destroy')) {
    return 'bg-rose-50 border-rose-400 text-rose-700 font-bold shadow-xs ring-1 ring-rose-300';
  }
  // 🟣 Khác (Check-in, Duyệt...)
  return 'bg-purple-50 border-purple-400 text-purple-700 font-bold shadow-xs ring-1 ring-purple-300';
};