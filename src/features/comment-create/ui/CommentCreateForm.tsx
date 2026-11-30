import s from './CommentCreateForm.module.css'
import { Input } from '@shared/ui/Input'

//заготовочка
export const CommentCreateForm = () => {
  return (
    <div className={s.composer}>
      <Input variant="text" placeholder="Add a Comment..." aria-label="Add a Comment" />
      <button type="button" className={s.publish} disabled>
        Publish
      </button>
    </div>
  )
}
