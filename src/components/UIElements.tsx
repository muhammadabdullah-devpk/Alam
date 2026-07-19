import React from 'react';

/**
 * Premium Progress Ring for Attendance / Performance Scores
 */
export const ProgressRing: React.FC<{
  percentage: number;
  size?: number;
  strokeWidth?: number;
  color?: string;
  label?: string;
}> = ({ percentage, size = 64, strokeWidth = 6, color = 'stroke-secondary-container', label }) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <div className="flex flex-col items-center justify-center">
      <div className="relative" style={{ width: size, height: size }}>
        <svg className="transform -rotate-90 w-full h-full">
          {/* Background circle */}
          <circle
            className="stroke-outline-variant/25 fill-transparent"
            strokeWidth={strokeWidth}
            r={radius}
            cx={size / 2}
            cy={size / 2}
          />
          {/* Foreground circle */}
          <circle
            className={`${color} fill-transparent transition-all duration-1000 ease-out`}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            r={radius}
            cx={size / 2}
            cy={size / 2}
          />
        </svg>
        <span className="absolute inset-0 flex items-center justify-center font-bold text-sm text-primary dark:text-primary-fixed">
          {percentage}%
        </span>
      </div>
      {label && <span className="text-xs text-on-surface-variant mt-1.5 font-medium">{label}</span>}
    </div>
  );
};

/**
 * Interactive Apple/Stripe-style Animated Skill Radar Chart using custom raw SVGs
 */
export const CohortSkillMatrix: React.FC<{
  scores?: { quality: number; attendance: number; velocity: number; innovation: number; consistency: number };
}> = ({ scores = { quality: 88, attendance: 92, velocity: 80, innovation: 85, consistency: 90 } }) => {
  // Translate percentages (0-100) to svg coordinates (center is 100, 100, max radius is 90)
  const getCoordinates = (value: number, angle: number) => {
    const r = (value / 100) * 85;
    const rad = (angle * Math.PI) / 180;
    const x = 100 + r * Math.sin(rad);
    const y = 100 - r * Math.cos(rad);
    return { x, y };
  };

  const p1 = getCoordinates(scores.quality, 0);
  const p2 = getCoordinates(scores.attendance, 72);
  const p3 = getCoordinates(scores.velocity, 144);
  const p4 = getCoordinates(scores.innovation, 216);
  const p5 = getCoordinates(scores.consistency, 288);

  const polyPoints = `${p1.x},${p1.y} ${p2.x},${p2.y} ${p3.x},${p3.y} ${p4.x},${p4.y} ${p5.x},${p5.y}`;

  return (
    <div className="glass-panel rounded-2xl p-6 flex flex-col items-center justify-center h-full border border-white/20 shadow-xl bg-white/40 backdrop-blur-md">
      <div className="w-full flex justify-between items-center mb-4">
        <div>
          <h3 className="font-headline-md text-base font-bold text-primary dark:text-primary-fixed">Cohort Skill Matrix</h3>
          <p className="text-xs text-on-surface-variant">Aggregated AI skill evaluation</p>
        </div>
        <span className="text-xs font-mono font-semibold text-secondary-container bg-secondary-fixed/30 px-2 py-0.5 rounded-full">AI Evaluated</span>
      </div>
      <div className="relative w-full max-w-[280px] h-[280px] flex items-center justify-center">
        <svg className="w-full h-full overflow-visible" viewBox="0 0 200 200">
          {/* Background Webs */}
          {[20, 40, 60, 80, 100].map((val) => {
            const r1 = getCoordinates(val, 0);
            const r2 = getCoordinates(val, 72);
            const r3 = getCoordinates(val, 144);
            const r4 = getCoordinates(val, 216);
            const r5 = getCoordinates(val, 288);
            return (
              <polygon
                key={val}
                className="stroke-outline-variant/30 fill-none"
                strokeWidth="0.75"
                points={`${r1.x},${r1.y} ${r2.x},${r2.y} ${r3.x},${r3.y} ${r4.x},${r4.y} ${r5.x},${r5.y}`}
              />
            );
          })}

          {/* Web Axes */}
          {[0, 72, 144, 216, 288].map((angle) => {
            const end = getCoordinates(100, angle);
            return (
              <line
                key={angle}
                x1="100"
                y1="100"
                x2={end.x}
                y2={end.y}
                className="stroke-outline-variant/20"
                strokeWidth="1"
              />
            );
          })}

          {/* Actual Data Polygon */}
          <polygon
            className="fill-primary/10 stroke-primary transition-all duration-700"
            points={polyPoints}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />

          {/* Dot Markers */}
          {[p1, p2, p3, p4, p5].map((p, idx) => (
            <circle
              key={idx}
              className="fill-secondary-container stroke-white"
              strokeWidth="1.5"
              cx={p.x}
              cy={p.y}
              r="4.5"
            />
          ))}

          {/* Labels */}
          <text className="fill-primary dark:fill-primary-fixed font-bold text-[10px]" textAnchor="middle" x="100" y="10">Quality</text>
          <text className="fill-primary dark:fill-primary-fixed font-bold text-[10px]" textAnchor="start" x="184" y="70">Attendance</text>
          <text className="fill-primary dark:fill-primary-fixed font-bold text-[10px]" textAnchor="middle" x="160" y="185">Velocity</text>
          <text className="fill-primary dark:fill-primary-fixed font-bold text-[10px]" textAnchor="middle" x="40" y="185">Innovation</text>
          <text className="fill-primary dark:fill-primary-fixed font-bold text-[10px]" textAnchor="end" x="16" y="70">Consistency</text>
        </svg>
      </div>
    </div>
  );
};

/**
 * Grade Trajectory Chart showing Actual vs AI-Predicted Grades
 */
export const GradeTrajectory: React.FC<{
  actual?: number[];
  predicted?: number[];
  labels?: string[];
}> = ({
  actual = [72, 80, 85, 91, 95],
  predicted = [70, 78, 88, 92, 98],
  labels = ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5']
}) => {
  const width = 400;
  const height = 180;
  const padding = 25;

  const isEmpty = !actual || actual.length === 0;

  const getPointsStr = (data: number[]) => {
    if (data.length === 0) return '';
    if (data.length === 1) {
      const y = height - padding - (data[0] / 100) * (height - padding * 2);
      return `${padding},${y} ${width - padding},${y}`;
    }
    return data.map((val, idx) => {
      const x = padding + (idx / (data.length - 1)) * (width - padding * 2);
      const y = height - padding - (val / 100) * (height - padding * 2);
      return `${x},${y}`;
    }).join(' ');
  };

  const actualPoints = getPointsStr(actual);
  const predictedPoints = getPointsStr(predicted);

  return (
    <div className="glass-panel rounded-2xl p-6 border border-white/20 shadow-xl bg-white/40 backdrop-blur-md flex flex-col h-full">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h3 className="font-headline-md text-base font-bold text-primary dark:text-primary-fixed">Grade Trajectory</h3>
          <p className="text-xs text-on-surface-variant">AI-predicted vs Actual academic average</p>
        </div>
        <div className="flex gap-4 bg-surface-container-low px-3 py-1.5 rounded-lg border border-outline-variant/30 text-[11px] font-medium">
          <div className="flex items-center gap-1.5 text-primary">
            <span className="w-2.5 h-2.5 rounded-full bg-primary inline-block"></span> Actual
          </div>
          <div className="flex items-center gap-1.5 text-on-surface-variant">
            <span className="w-2.5 h-2.5 rounded-full bg-transparent border-2 border-secondary-container border-dashed inline-block"></span> Predicted
          </div>
        </div>
      </div>

      <div className="relative flex-1 w-full flex flex-col justify-end">
        <svg className="w-full h-[150px] overflow-visible" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none">
          <defs>
            <linearGradient id="areaGrad" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="#002B5B" stopOpacity="0.15" />
              <stop offset="100%" stopColor="#002B5B" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Grid lines */}
          {[0, 25, 50, 75, 100].map((gridVal) => {
            const y = height - padding - (gridVal / 100) * (height - padding * 2);
            return (
              <line
                key={gridVal}
                x1={padding}
                y1={y}
                x2={width - padding}
                y2={y}
                className="stroke-outline-variant/20"
                strokeDasharray="4 4"
                strokeWidth="1"
              />
            );
          })}

          {!isEmpty && (
            <>
              {/* Actual line area fill */}
              <path
                d={`M ${padding},${height - padding} L ${actualPoints} L ${width - padding},${height - padding} Z`}
                fill="url(#areaGrad)"
              />

              {/* Predicted Line (Dashed) */}
              <polyline
                fill="none"
                className="stroke-secondary-container"
                strokeWidth="2.5"
                strokeDasharray="6 4"
                points={predictedPoints}
              />

              {/* Actual Line (Solid) */}
              <polyline
                fill="none"
                className="stroke-primary"
                strokeWidth="3.5"
                strokeLinecap="round"
                points={actualPoints}
              />

              {/* Coordinate Points */}
              {actual.map((val, idx) => {
                const x = actual.length === 1 
                  ? padding 
                  : padding + (idx / (actual.length - 1)) * (width - padding * 2);
                const y = height - padding - (val / 100) * (height - padding * 2);
                return (
                  <circle
                    key={idx}
                    className="fill-white stroke-primary"
                    strokeWidth="2.5"
                    cx={x}
                    cy={y}
                    r="4.5"
                  />
                );
              })}
            </>
          )}

          {isEmpty && (
            <text
              x={width / 2}
              y={height / 2}
              textAnchor="middle"
              className="fill-black/50 dark:fill-white/50 font-black text-xs"
            >
              No grades recorded yet. Submit assignments to begin tracking!
            </text>
          )}
        </svg>

        {/* X Axis Labels */}
        <div className="flex justify-between mt-2 px-6 text-[11px] font-semibold text-on-surface-variant font-mono">
          {labels.map((lbl, idx) => <span key={idx}>{lbl}</span>)}
        </div>
      </div>
    </div>
  );
};

/**
 * Beautiful skeleton loading placeholders
 */
export const LoadingSkeleton: React.FC = () => {
  return (
    <div className="space-y-4 animate-pulse p-6 bg-white/40 rounded-2xl border border-white/20">
      <div className="h-4 bg-outline-variant/30 rounded w-2/5"></div>
      <div className="space-y-2">
        <div className="h-10 bg-outline-variant/30 rounded"></div>
        <div className="h-10 bg-outline-variant/30 rounded w-5/6"></div>
        <div className="h-10 bg-outline-variant/20 rounded w-2/3"></div>
      </div>
    </div>
  );
};

/**
 * Announcement Badge styling helper
 */
export const getPriorityBadge = (priority: 'High' | 'Medium' | 'Low') => {
  switch (priority) {
    case 'High':
      return 'bg-error/10 text-error border-error/20';
    case 'Medium':
      return 'bg-secondary-container/10 text-secondary-container border-secondary-container/20';
    case 'Low':
      return 'bg-tertiary-container/10 text-on-tertiary-container border-tertiary-container/20';
  }
};
