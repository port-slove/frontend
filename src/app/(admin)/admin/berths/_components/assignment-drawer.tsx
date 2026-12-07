"use client";

import { useState } from "react";

import { ActionOption, AnchorIcon, Button, Card, CloseIcon, TextField } from "@/shared/ui";

import { SmallSwitch } from "./small-switch";
import type { AssignmentDraft } from "./types";

const COMMENT_MAX = 500;

export interface AssignmentDrawerProps {
  draft: AssignmentDraft;
  onClose: () => void;
}

export function AssignmentDrawer({ draft, onClose }: AssignmentDrawerProps) {
  const [vesselSelected, setVesselSelected] = useState(true);
  const [optionId, setOptionId] = useState(draft.selectedOptionId);
  const [shareWithOrg, setShareWithOrg] = useState(false);
  const [comment, setComment] = useState("");

  return (
    <Card
      variant="flat"
      role="complementary"
      aria-label="선석 배정 추천"
      className="w-84 shrink-0 gap-4 shadow-xs"
    >
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-h4 text-primary">선석 배정 추천</h2>
        <button
          type="button"
          aria-label="배정 추천 닫기"
          onClick={onClose}
          className="text-primary"
        >
          <CloseIcon className="size-4.5" />
        </button>
      </div>

      <section className="flex flex-col gap-1.5">
        <p className="text-caption-md text-secondary">선박 선택 *</p>
        {/* TODO: 선박 검색/선택 드롭다운 */}
        <div className="flex h-10 items-center gap-2 rounded-md border border-default px-3">
          <p className="flex-1 truncate">
            {vesselSelected ? (
              <span className="text-label-md text-primary">{draft.vesselName}</span>
            ) : (
              <span className="text-body-sm text-tertiary">선박을 선택하세요</span>
            )}
          </p>
          {vesselSelected && (
            <button
              type="button"
              aria-label="선박 선택 해제"
              onClick={() => setVesselSelected(false)}
              className="text-tertiary"
            >
              <CloseIcon className="size-3.5" />
            </button>
          )}
        </div>
        {vesselSelected && (
          <p className="flex flex-wrap gap-x-2.5 text-caption-md text-tertiary">
            {draft.vesselMeta.map((item) => (
              <span key={item}>{item}</span>
            ))}
          </p>
        )}
      </section>

      <section role="radiogroup" aria-label="추천 선석" className="flex flex-col gap-2">
        <p className="text-caption-md text-secondary">추천 선석</p>
        {draft.message && <p className="text-caption-md text-error">{draft.message}</p>}
        {draft.options.map((option) => (
          <ActionOption
            key={option.id}
            role="radio"
            aria-checked={option.id === optionId}
            selected={option.id === optionId}
            icon={<AnchorIcon />}
            title={[option.title, ...option.tags].map((part) => (
              <span key={part}>{part}</span>
            ))}
            description={option.details.map((part) => (
              <span key={part}>{part}</span>
            ))}
            onClick={() => setOptionId(option.id)}
          />
        ))}
      </section>

      <section className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between gap-2">
          <label htmlFor="assignment-comment" className="text-caption-md text-secondary">
            코멘트
          </label>
          <div className="flex items-center gap-2">
            <span className="text-caption-md text-secondary">내 조직에 함께 공유</span>
            <SmallSwitch
              checked={shareWithOrg}
              onCheckedChange={setShareWithOrg}
              aria-label="내 조직에 함께 공유"
            />
          </div>
        </div>
        <TextField
          multiline
          id="assignment-comment"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          maxLength={COMMENT_MAX}
          placeholder="재배정 사유나 전달 사항을 입력해주세요."
          className="h-18 rounded-md p-3"
        />
        <p className="self-end text-caption-md text-tertiary">
          {comment.length} / {COMMENT_MAX}
        </p>
      </section>

      <span className="flex-1" />

      {/* TODO: 배정 API 가 생기면 mutation 으로 연결 */}
      <div className="flex gap-2">
        <Button variant="outline" size="sm" className="flex-1">
          기존 배정 유지
        </Button>
        <Button size="sm" className="flex-1 shadow-none" disabled={!vesselSelected}>
          재배정
        </Button>
      </div>
    </Card>
  );
}
