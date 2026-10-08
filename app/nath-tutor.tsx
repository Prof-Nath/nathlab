"use client";
import { useState } from "react";
import { brand } from "@/lib/site-config";
import {
  tutorModes,
  type TutorContext,
  type TutorMode,
} from "@/lib/ai/contract";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";

export function NathTutor({ context }: { context: TutorContext }) {
  const [mode, setMode] = useState<TutorMode>("Teacher");
  const content =
    mode === "Teacher"
      ? [
          context.concept ||
            "Read the concept, predict the demonstration, then compare your prediction.",
          ...(context.objective ? ["Goal: " + context.objective] : []),
          ...(context.caseFile ? ["Practice case: " + context.caseFile] : []),
        ]
      : mode === "Coach"
        ? context.hints?.length
          ? context.hints
          : [
              "Describe what you expected, what happened and the smallest step you can check.",
            ]
        : mode === "Challenge"
          ? [
              context.challenge ||
                "Try the independent task without reopening the worked example.",
            ]
          : mode === "Assessment"
            ? [
                "Explain your reasoning before selecting an answer. Use your test results to challenge assumptions. Assessment Mode does not reveal answer keys.",
              ]
            : context.rubric?.length
              ? context.rubric
              : [
                  "Compare your work with the rubric and record one specific improvement.",
                ];
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline">Ask {brand.assistant}</Button>
      </DialogTrigger>
      <DialogContent className="max-h-[85dvh] overflow-y-auto bg-card">
        <DialogHeader>
          <DialogTitle>{brand.assistant}</DialogTitle>
          <DialogDescription>
            Guided resources for {context.title}. Live AI is not connected.
          </DialogDescription>
        </DialogHeader>
        <label id="tutor-mode-label" className="text-sm">
          Tutor mode
        </label>
        <Select value={mode} onValueChange={(value) => setMode(value as TutorMode)}>
          <SelectTrigger aria-labelledby="tutor-mode-label">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {tutorModes.map((item) => (
              <SelectItem key={item} value={item}>
                {item} Mode
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <div className="space-y-3 leading-7">
          {content.map((text, index) => (
            <p key={index}>{text}</p>
          ))}
        </div>
        <p className="text-sm text-muted-foreground">
          No external AI request is made. Personalized conversation will be
          enabled only after a provider is deliberately configured.
        </p>
      </DialogContent>
    </Dialog>
  );
}

