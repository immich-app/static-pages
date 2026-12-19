import { Constants } from '../constants.js';
import { Confidence, TraceReason } from '../enum.js';
import type { ConfidenceAssessment } from './state.js';

type Doubt = keyof typeof Constants.Confidence.DoubtCeilings;

interface EvidenceKind {
  Reliability: number;
  Reason?: TraceReason;
}

interface Vote<Kind extends string> {
  kind: Kind;
  agrees: boolean;
}

interface ScoreInput<Kind extends string> {
  own: Kind;
  kinds: Record<Kind, EvidenceKind>;
  votes: Vote<Kind>[];
  contradicted: TraceReason;
  doubts?: Doubt[];
}

export const scoreConfidence = <Kind extends string>({
  own,
  kinds,
  votes,
  contradicted,
  doubts = [],
}: ScoreInput<Kind>): ConfidenceAssessment => {
  const { NeutralReliability, MaxScore, DoubtCeilings } = Constants.Confidence;
  const voters = votes.filter(({ kind }) => kind !== own && kinds[kind].Reliability > NeutralReliability);
  const agree = [...new Set(voters.filter(({ agrees }) => agrees).map(({ kind }) => kind))];
  const disagree = [...new Set(voters.map(({ kind }) => kind))].filter((kind) => !agree.includes(kind));
  const logOdds = (kind: Kind) => {
    const reliability = kinds[kind].Reliability;
    return Math.log(reliability / (MaxScore - reliability));
  };
  const sum = logOdds(own) + sumOf(agree.map(logOdds)) - sumOf(disagree.map(logOdds));
  const ceiling = doubts.reduce((product, doubt) => (product * DoubtCeilings[doubt]) / MaxScore, 1);
  const score = Math.round(MaxScore * (1 / (1 + Math.exp(-sum))) * ceiling);
  const level = getLevel(score);
  const reasons = [kinds[own].Reason, ...doubts, disagree.length > 0 ? contradicted : undefined].filter(
    (reason) => reason !== undefined,
  );
  return { score, level, reasons: level === Confidence.High ? [] : reasons, agree, disagree };
};

const sumOf = (values: number[]) => values.reduce((total, value) => total + value, 0);

const getLevel = (score: number) => {
  const { High, Medium } = Constants.Confidence.LevelMinimums;
  if (score >= High) {
    return Confidence.High;
  }

  return score >= Medium ? Confidence.Medium : Confidence.Low;
};
