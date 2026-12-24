// Simple, explainable matching algorithm for LostLink.
// Compares an item against opposite-type unclaimed items (Lost <-> Found)
// and scores matches out of 100 based on category, location, keywords, and date.

const STOPWORDS = new Set([
  'the', 'and', 'for', 'with', 'near', 'from', 'that', 'this', 'have', 'has',
  'was', 'were', 'are', 'but', 'not', 'one', 'two', 'three', 'its', 'into',
  'inside', 'left', 'lost', 'found', 'probably', 'very', 'also', 'out', 'off',
  'over', 'under', 'after', 'before', 'between', 'somewhere', 'next', 'looks',
  'like', 'small', 'large', 'really', 'need', 'back', 'there', 'might', 'been',
])

function tokenize(text) {
  return (text ?? '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((word) => word.length >= 3 && !STOPWORDS.has(word))
}

function getDaysApart(dateA, dateB) {
  if (!dateA || !dateB) return Infinity
  const diffMs = Math.abs(new Date(dateA) - new Date(dateB))
  return diffMs / (1000 * 60 * 60 * 24)
}

export function findMatches(targetItem, allItems, limit = 3) {
  if (!targetItem) return []
  const targetStatus = targetItem.status ?? targetItem.type
  if (targetStatus === 'claimed') return []

  const oppositeType = targetItem.type === 'lost' ? 'found' : 'lost'
  const targetLocationTokens = new Set(tokenize(targetItem.location))
  const targetTextTokens = new Set(
    tokenize(`${targetItem.title} ${targetItem.description}`),
  )

  return allItems
    .filter((candidate) => {
      if (candidate.id === targetItem.id) return false
      const status = candidate.status ?? candidate.type
      return status !== 'claimed' && candidate.type === oppositeType
    })
    .map((candidate) => {
      let score = 0
      const reasons = []

      // 1. Category match (+40)
      if (candidate.category === targetItem.category) {
        score += 40
        reasons.push('Same category')
      }

      // 2. Location similarity (+25)
      const locTokens = tokenize(candidate.location)
      const sharedLoc = locTokens.some((word) => targetLocationTokens.has(word))
      if (sharedLoc) {
        score += 25
        reasons.push('Similar location')
      }

      // 3. Keyword overlap in title/description (up to +25)
      const candTextTokens = new Set(
        tokenize(`${candidate.title} ${candidate.description}`),
      )
      const sharedKeywords = [...candTextTokens].filter((word) =>
        targetTextTokens.has(word),
      )
      if (sharedKeywords.length > 0) {
        score += Math.min(25, sharedKeywords.length * 8)
        reasons.push('Matching keywords')
      }

      // 4. Close date within 7 days (+10)
      const daysApart = getDaysApart(targetItem.date, candidate.date)
      if (daysApart <= 7) {
        score += 10
        reasons.push('Reported nearby in date')
      }

      return { item: candidate, score: Math.min(100, score), reasons }
    })
    .filter((match) => match.score >= 40)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
}
