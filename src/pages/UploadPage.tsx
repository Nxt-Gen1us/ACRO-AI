import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Upload, FileText, Network, Target, CheckCircle2, File } from "lucide-react";

const pipelineSteps = [
  { icon: FileText, label: "Resume Parsing Agent", desc: "Extracting structured data..." },
  { icon: Network, label: "Skill Taxonomy Agent", desc: "Normalizing skills..." },
  { icon: Target, label: "Matching Agent", desc: "Finding best job matches..." },
  { icon: CheckCircle2, label: "Completed", desc: "Ready for review" },
];

const UploadPage = () => {
  const [uploading, setUploading] = useState(false);
  const [currentStep, setCurrentStep] = useState(-1);
  const [dragOver, setDragOver] = useState(false);

  const simulateUpload = () => {
    setUploading(true);
    setCurrentStep(0);
    let step = 0;
    const interval = setInterval(() => {
      step++;
      setCurrentStep(step);
      if (step >= pipelineSteps.length - 1) clearInterval(interval);
    }, 1500);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Upload Resume</h1>
        <p className="text-sm text-muted-foreground">Upload a resume to start the AI parsing pipeline.</p>
      </div>

      {/* Drop zone */}
      <motion.div
        onDragOver={e => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={e => { e.preventDefault(); setDragOver(false); simulateUpload(); }}
        onClick={() => !uploading && simulateUpload()}
        whileHover={{ scale: uploading ? 1 : 1.01 }}
        className={`relative cursor-pointer rounded-2xl border-2 border-dashed p-16 text-center transition-all duration-300 ${
          dragOver ? "border-primary bg-primary/5 glow-border" : uploading ? "border-success/40 bg-success/5" : "border-glass-border hover:border-primary/40 hover:bg-surface/50"
        }`}
      >
        {!uploading ? (
          <div className="space-y-4">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center">
              <Upload className="w-8 h-8 text-primary" />
            </div>
            <div>
              <p className="text-lg font-medium text-foreground">Drag & drop your resume here</p>
              <p className="text-sm text-muted-foreground mt-1">or click to browse</p>
            </div>
            <div className="flex justify-center gap-3">
              {["PDF", "DOCX", "TXT"].map(f => (
                <span key={f} className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface text-xs text-muted-foreground border border-glass-border">
                  <File className="w-3 h-3" /> {f}
                </span>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            <CheckCircle2 className="w-12 h-12 text-success mx-auto" />
            <p className="text-lg font-medium text-foreground">resume_sarah_chen.pdf</p>
            <p className="text-sm text-muted-foreground">Processing with AI agents...</p>
          </div>
        )}
      </motion.div>

      {/* Pipeline */}
      <AnimatePresence>
        {uploading && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card p-6"
          >
            <h3 className="text-sm font-semibold text-foreground mb-6">AI Processing Pipeline</h3>
            <div className="flex items-center justify-between">
              {pipelineSteps.map((step, i) => {
                const isComplete = i <= currentStep;
                const isCurrent = i === currentStep && i < pipelineSteps.length - 1;
                return (
                  <div key={step.label} className="flex items-center flex-1">
                    <div className="flex flex-col items-center text-center flex-1">
                      <motion.div
                        animate={isComplete ? { scale: [1, 1.15, 1] } : {}}
                        transition={{ duration: 0.4 }}
                        className={`w-12 h-12 rounded-xl flex items-center justify-center border transition-all duration-500 ${
                          isComplete
                            ? "bg-success/15 border-success/30 shadow-[0_0_15px_hsl(142_71%_45%/0.3)]"
                            : "bg-surface border-glass-border"
                        }`}
                      >
                        {isCurrent ? (
                          <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                        ) : (
                          <step.icon className={`w-5 h-5 ${isComplete ? "text-success" : "text-muted-foreground"}`} />
                        )}
                      </motion.div>
                      <p className={`text-xs font-medium mt-2 ${isComplete ? "text-foreground" : "text-muted-foreground"}`}>{step.label}</p>
                      <p className="text-[10px] text-muted-foreground mt-0.5">{step.desc}</p>
                    </div>
                    {i < pipelineSteps.length - 1 && (
                      <div className={`h-0.5 w-full mx-2 rounded transition-colors duration-500 ${isComplete && i < currentStep ? "bg-success" : "bg-glass-border"}`} />
                    )}
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default UploadPage;
