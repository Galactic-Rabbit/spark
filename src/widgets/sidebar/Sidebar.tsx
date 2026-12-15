'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import * as NavigationMenu from '@radix-ui/react-navigation-menu'
import s from './Sidebar.module.css'
import {
  Bookmark,
  BookmarkFill,
  Home,
  HomeFill,
  MessageCircle,
  MessageCircleFill,
  Person,
  PersonFill,
  PlusSquare,
  PlusSquareFill,
  Search,
  TrendingUp,
} from '@shared/ui/icons'
import { LogoutButton } from '@features/auth-logout'
import { useSession } from '@entities/session'

type MenuItem = {
  label: string
  href: string
  icon: ({ className }: { className?: string }) => React.ReactNode
  iconActive?: ({ className }: { className?: string }) => React.ReactNode
  isGroupStart?: boolean
  disabled?: boolean
}

const menuItems: MenuItem[] = [
  // Группа 1: Feed
  { label: 'Feed', href: '/feed', icon: Home, iconActive: HomeFill },
  { label: 'Create', href: '', icon: PlusSquare, iconActive: PlusSquareFill },
  { label: 'My Profile', href: '/profile', icon: Person, iconActive: PersonFill },
  { label: 'Messenger', href: '/messenger', icon: MessageCircle, iconActive: MessageCircleFill },
  { label: 'Search', href: '/search', icon: Search },
  // Группа 2: Statistics
  { label: 'Statistics', href: '/statistics', icon: TrendingUp, isGroupStart: true },
  { label: 'Favorites', href: '/favorites', icon: Bookmark, iconActive: BookmarkFill },
]

export const Sidebar = () => {
  // Sidebar используется в нескольких layout, поэтому он сам хранит состояние модалки Create.
  // const [isCreateOpen, setIsCreateOpen] = useState(false)
  const pathname = usePathname()
  const { user } = useSession()
  const userId = user?.userId

  return (
    <>
      <aside className={s.sidebar}>
        <NavigationMenu.Root className={s.navRoot}>
          <NavigationMenu.List className={s.navList}>
            {menuItems.map((item, index) => {
              let href: string
              if (item.label === 'My Profile' && userId != null) {
                href = `/profile/${userId}`
              } else if (item.label === 'Create' && userId != null) {
                href = `/profile/${userId}?action=create`
              } else {
                href = item.href
              }
              // const isProfile = item.label === 'My Profile'
              // const href = isProfile && userId != null ? `/profile/${userId}` : item.href
              const isCreatedPost = pathname === `/profile/${userId}?action=create`
              const isActive = isCreatedPost
              //|| pathname === href
              const Icon = isActive && item.iconActive ? item.iconActive : item.icon
              const isFirstInGroup = item.isGroupStart && index > 0

              return (
                <NavigationMenu.Item
                  key={item.label}
                  className={`${s.navItem} ${isFirstInGroup ? s.groupStart : ''}`}
                >
                  {/*{href === null ? (*/}
                  {/*  <button*/}
                  {/*    type="button"*/}
                  {/*    className={`${s.navLink} ${s.createButton} ${isActive ? `${s.active} text-bold-sm` : 'text-regular-sm'}`}*/}
                  {/*    aria-haspopup="dialog"*/}
                  {/*    aria-expanded={isCreateOpen}*/}
                  {/*    onClick={() => setIsCreateOpen(true)}*/}
                  {/*  >*/}
                  {/*    <Icon className={s.icon} />*/}
                  {/*    <span className={s.label}>{item.label}</span>*/}
                  {/*  </button>*/}
                  {/*) : (*/}
                  <NavigationMenu.Link asChild>
                    <Link
                      href={href}
                      className={`
    ${s.navLink} 
    ${isActive ? `${s.active} text-bold-sm` : 'text-regular-sm'} 
    ${item.disabled ? s.disabled : ''}
    
`}
                    >
                      <Icon className={s.icon} />
                      <span className={s.label}>{item.label}</span>
                    </Link>
                  </NavigationMenu.Link>
                </NavigationMenu.Item>
              )
            })}

            <NavigationMenu.Item className={`${s.navItem} ${s.logoutSection}`}>
              <LogoutButton />
            </NavigationMenu.Item>
          </NavigationMenu.List>
        </NavigationMenu.Root>
      </aside>
      {/*<CreatePostModal open={isCreateOpen} onClose={() => setIsCreateOpen(false)} />*/}
    </>
  )
}
