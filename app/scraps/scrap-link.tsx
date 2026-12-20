// 원래 글을 새 탭으로 여는 링크. 가장 가까운 relative 상자 전체를 덮어서,
// 사진이나 빈 곳을 눌러도 열린다. 따로 눌러야 하는 버튼은 z-10으로 올린다.
export function ScrapLink({
  url,
  onOpen,
  children,
}: {
  url: string;
  onOpen: () => void;
  children: React.ReactNode;
}) {
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      onClick={onOpen}
      // 마우스 가운데 버튼으로 열어도 '봄'이 되게 한다.
      onAuxClick={(e) => {
        if (e.button === 1) onOpen();
      }}
      className="after:absolute after:inset-0"
    >
      {children}
    </a>
  );
}
