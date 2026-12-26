export const PIPELINE_STAGES = ['Wishlist', 'Applied', 'Screening', 'Interview', 'Offer'];
export const ALL_STATUSES = [...PIPELINE_STAGES, 'Archived'];
export const PRIORITIES = ['High', 'Medium', 'Low'];

export const STAGE_COLORS = {
  Wishlist: '#7C3AED',
  Applied: '#2563EB',
  Screening: '#D97706',
  Interview: '#E85D2A',
  Offer: '#059669',
  Archived: '#64748B',
};

export function getHumanGreeting(firstName = 'there') {
  const hour = new Date().getHours();
  if (hour < 12) return `Good morning, ${firstName}`;
  if (hour < 17) return `Good afternoon, ${firstName}`;
  return `Good evening, ${firstName}`;
}

export function formatShortDate(dateValue) {
  if (!dateValue) return '—';
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

export function formatRelativeDays(dateValue) {
  if (!dateValue) return '';
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return '';
  const diffMs = d.getTime() - Date.now();
  const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));
  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Tomorrow';
  if (diffDays === -1) return 'Yesterday';
  if (diffDays > 1) return `In ${diffDays} days`;
  return `${Math.abs(diffDays)}d ago`;
}

export function toDateInputValue(dateValue) {
  if (!dateValue) return '';
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return '';
  return d.toISOString().slice(0, 10);
}

export function getCompanyInitials(company = '') {
  const words = company.trim().split(/\s+/).filter(Boolean);
  if (!words.length) return '?';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

export function buildFollowUpDraft(job, user, channel = 'email') {
  const recipient = job.contactName ? job.contactName.split(' ')[0] : 'Hiring Team';
  const skillsHighlight = (job.matchedSkills?.length ? job.matchedSkills : user?.skills || [])
    .slice(0, 3)
    .join(', ');
  const appliedWhen = formatShortDate(job.appliedDate);
  const fullName = user?.name || 'Avinash Sahani';
  const collegeLine = user?.college
    ? `${user.college} (${user.graduationYear || '2028'}${user.cgpa ? `, CGPA ${user.cgpa}` : ''})`
    : 'Computer Engineering undergraduate';

  if (channel === 'linkedin') {
    return (
      `Hi ${recipient}, hope your week is going well! I applied for the ${job.role} role at ${job.company} (${appliedWhen}) ` +
      `and wanted to share a quick note. With hands-on projects in ${skillsHighlight || 'MERN & Python'}, ` +
      `I'd love the chance to contribute to your engineering team. Happy to share my live project demos anytime — thanks! — ${fullName}`
    );
  }

  return `Subject: Following up on ${job.role} application — ${fullName}

Hi ${recipient},

I hope you're doing well. I applied for the ${job.role} position at ${job.company} on ${appliedWhen} and wanted to politely check in on the timeline for next steps.

As a ${collegeLine}, I've been building full-stack applications using ${skillsHighlight || 'JavaScript, React, Node.js, and MongoDB'}, and I'm genuinely excited about how ${job.company} approaches product engineering.

I'd be grateful for an opportunity to walk you through my work or complete any technical assessment. Thank you for your time!

Warm regards,
${fullName}
${user?.phone ? `${user.phone} | ` : ''}${user?.email || ''}`;
}
