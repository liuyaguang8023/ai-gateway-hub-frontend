interface VersionTagProps {
  version: string;
}

export default function VersionTag({ version }: VersionTagProps) {
  return (
    <span
      style={{
        display: 'inline-block',
        padding: '1px 6px',
        borderRadius: 4,
        fontSize: 11,
        fontWeight: 500,
        fontFamily: '"JetBrains Mono", "Fira Code", monospace',
        background: '#F0F1F5',
        color: '#4A5068',
      }}
    >
      {version}
    </span>
  );
}
