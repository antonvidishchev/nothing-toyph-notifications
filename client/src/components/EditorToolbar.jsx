import ToolbarButton from './ToolbarButton.jsx';

export default function EditorToolbar({
  onInvert,
  onClear,
  onUpload,
  onExport,
  onImport,
  onQrCode,
  imageUploadRef,
  jsonImportRef,
  onImageUploadChange,
  onJsonImportChange,
}) {
  return (
    <div
      style={{
        display: 'flex',
        gap: '12px',
        marginTop: '16px',
      }}
    >
      <ToolbarButton onClick={onInvert}>Invert Colors</ToolbarButton>
      <ToolbarButton onClick={onClear}>Clear</ToolbarButton>
      <ToolbarButton onClick={onUpload}>Upload Image</ToolbarButton>
      <ToolbarButton onClick={onExport} testId="export-json-button">
        Export JSON
      </ToolbarButton>
      <ToolbarButton onClick={onImport} testId="import-json-button">
        Import JSON
      </ToolbarButton>
      <ToolbarButton onClick={onQrCode} testId="qr-code-button">
        QR Code
      </ToolbarButton>
      <input
        ref={imageUploadRef}
        type="file"
        accept="image/png,image/jpeg,image/gif,image/webp"
        data-testid="image-upload-input"
        onChange={onImageUploadChange}
        style={{ display: 'none' }}
      />
      <input
        ref={jsonImportRef}
        type="file"
        accept=".json"
        data-testid="json-import-input"
        onChange={onJsonImportChange}
        style={{ display: 'none' }}
      />
    </div>
  );
}
