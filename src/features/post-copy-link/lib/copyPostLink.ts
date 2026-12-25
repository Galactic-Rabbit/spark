/* Сылка пока не работает так как не реализован роут */

export const getPostLink = (userId: number, postId: number) =>
  `${window.location.origin}/profile/${userId}?postId=${postId}`

export const copyPostLink = async (userId: number, postId: number) => {
  const link = getPostLink(userId, postId)

  await navigator.clipboard.writeText(link)

  return link
}
