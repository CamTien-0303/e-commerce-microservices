export function PlaceholderPage({ title }: { title: string }) {
  return (
    <div className="card animateFadeIn">
      <div className="title" style={{ fontSize: 24, marginBottom: 8 }}>{title}</div>
      <div className="topMeta">Trang này sẽ được migrate từ UI cũ ở bước tiếp theo.</div>
    </div>
  );
}

