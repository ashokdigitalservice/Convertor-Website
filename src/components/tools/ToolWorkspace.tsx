import { useCallback, useRef, useState } from 'react';
import { ToolShell } from './ToolShell';
import {
  PassportPhotoTool,
  IdCardCropTool,
  PhotoResizerTool,
  JointPhotoTool,
} from './PrintPhotoTools';
import { ImageToPdfTool, PdfToolkitTool, PdfSignTool } from './PdfTools';
import {
  BiodataMakerTool,
  CardMakerTool,
  ApplicationMakerTool,
  HindiTypingTool,
} from './CardResumeTools';
import {
  UpiQrTool,
  BillMakerTool,
  AgeCalculatorTool,
  OmrMakerTool,
} from './ShopCoachingTools';
import { BulkIdStudio } from './BulkIdStudio';
import { PosterMakerStudio } from './PosterMakerStudio';
import { RateListStudio } from './RateListStudio';
import { LetterheadStudio } from './LetterheadStudio';
import { PhotoEditorStudio } from './PhotoEditorStudio';
import { ResumeStudio } from './ResumeStudio';
import {
  addLocalActivity,
  getLocalShopProfile,
  saveLocalDraft,
  type LocalDraft,
} from '../../lib/localStore';
import { TOOLS_CATALOG } from '../../data/catalog';
import type { ToolDefinition } from '../../types';

interface ToolWorkspaceProps {
  tool: ToolDefinition;
  initialDraft?: LocalDraft | null;
  onBack: () => void;
  onSelectTool?: (tool: ToolDefinition) => void;
}

export function ToolWorkspace({ tool, initialDraft, onBack, onSelectTool }: ToolWorkspaceProps) {
  const shop = getLocalShopProfile();
  const relatedTools = TOOLS_CATALOG.filter((t) => t.category === tool.category);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [docId, setDocId] = useState<string | undefined>(initialDraft?.id);
  const draftDataRef = useRef<Record<string, unknown>>(initialDraft?.payload || {});
  const draftTitleRef = useRef<string>(initialDraft?.title || tool.name);

  const handleChangeData = useCallback((data: Record<string, unknown>, title: string) => {
    draftDataRef.current = data;
    draftTitleRef.current = title;
  }, []);

  const handleExport = useCallback(
    (summary: string) => {
      addLocalActivity({
        toolId: tool.id,
        toolName: tool.name,
        category: tool.category,
        summary,
      });
    },
    [tool]
  );

  const handleSave = () => {
    setSaving(true);
    const savedId = saveLocalDraft({
      existingDocId: docId,
      toolId: tool.id,
      title: draftTitleRef.current,
      category: tool.category,
      payload: draftDataRef.current,
    });
    setDocId(savedId);
    setSaving(false);
    setSavedNotice(true);
    addLocalActivity({
      toolId: tool.id,
      toolName: tool.name,
      category: tool.category,
      summary: `Saved draft: ${draftTitleRef.current}`,
    });
    setTimeout(() => setSavedNotice(false), 2000);
  };

  const renderTool = () => {
    const draft = initialDraft?.payload;
    switch (tool.id) {
      case 'passport-photo':
        return <PassportPhotoTool onExport={handleExport} />;
      case 'id-card-crop':
        return <IdCardCropTool onExport={handleExport} />;
      case 'photo-resizer':
        return <PhotoResizerTool onExport={handleExport} />;
      case 'joint-photo':
        return <JointPhotoTool onExport={handleExport} />;
      case 'photo-editor':
        return <PhotoEditorStudio onExport={handleExport} />;
      case 'image-to-pdf':
        return <ImageToPdfTool onExport={handleExport} />;
      case 'pdf-toolkit':
        return <PdfToolkitTool onExport={handleExport} />;
      case 'pdf-sign':
        return <PdfSignTool onExport={handleExport} />;
      case 'resume-maker':
        return <ResumeStudio initialData={draft} onChangeData={handleChangeData} onExport={handleExport} />;
      case 'biodata-maker':
        return <BiodataMakerTool initialData={draft} onChangeData={handleChangeData} onExport={handleExport} />;
      case 'wedding-card':
        return <CardMakerTool initialMode="wedding" initialData={draft} onChangeData={handleChangeData} onExport={handleExport} />;
      case 'shok-sandesh':
        return <CardMakerTool initialMode="shok" initialData={draft} onChangeData={handleChangeData} onExport={handleExport} />;
      case 'birthday-card':
        return <CardMakerTool initialMode="birthday" initialData={draft} onChangeData={handleChangeData} onExport={handleExport} />;
      case 'card-maker':
        return <CardMakerTool initialData={draft} onChangeData={handleChangeData} onExport={handleExport} />;
      case 'application-maker':
        return <ApplicationMakerTool initialData={draft} onChangeData={handleChangeData} onExport={handleExport} />;
      case 'hindi-typing':
        return <HindiTypingTool onExport={handleExport} />;
      case 'upi-qr':
        return <UpiQrTool defaultShopName={shop.shopName} onExport={handleExport} />;
      case 'bill-maker':
        return (
          <BillMakerTool
            initialData={draft}
            defaultShop={shop.shopName}
            defaultAddress={shop.address}
            defaultGstin={shop.gstin}
            onChangeData={handleChangeData}
            onExport={handleExport}
          />
        );
      case 'poster-maker':
      case 'poster-letterhead':
        return (
          <PosterMakerStudio
            initialData={draft}
            defaultShop={shop.shopName}
            defaultPhone={shop.phone}
            defaultAddress={shop.address}
            onChangeData={handleChangeData}
            onExport={handleExport}
          />
        );
      case 'rate-list-maker':
        return (
          <RateListStudio
            initialData={draft}
            defaultShop={shop.shopName}
            defaultPhone={shop.phone}
            defaultAddress={shop.address}
            onChangeData={handleChangeData}
            onExport={handleExport}
          />
        );
      case 'letterhead-maker':
        return (
          <LetterheadStudio
            initialData={draft}
            defaultShop={shop.shopName}
            defaultPhone={shop.phone}
            defaultAddress={shop.address}
            onChangeData={handleChangeData}
            onExport={handleExport}
          />
        );
      case 'bulk-id':
        return <BulkIdStudio onExport={handleExport} />;
      case 'age-calculator':
        return <AgeCalculatorTool />;
      case 'omr-maker':
        return <OmrMakerTool onExport={handleExport} />;
      default:
        return <p className="text-sm text-slate-500">Tool not found.</p>;
    }
  };

  return (
    <ToolShell
      tool={tool}
      relatedTools={relatedTools}
      onSelectTool={onSelectTool}
      onBack={onBack}
      onSave={tool.saveable ? handleSave : undefined}
      saving={saving}
      savedNotice={savedNotice}
    >
      {renderTool()}
    </ToolShell>
  );
}
