import Image from 'next/image'
import Link from 'next/link'
import { Post } from '../model/types'
import s from './PostThumbnail.module.css'

type Props = {
  post: Post
}

export const PostThumbnail = ({ post }: Props) => {
  const cover = post.images[0]

  return (
    <li className={s.thumbnail}>
      {cover && (
        <Link
          href={`/profile/${post.ownerId}?postId=${post.id}`}
          onClick={(event) => event.stopPropagation()}
        >
          <Image
            src={cover.url}
            alt={`Post by ${post.userName}`}
            fill
            sizes="(max-width: 768px) 50vw, 25vw"
            className={s.image}
          />
        </Link>
      )}
    </li>
  )
}
