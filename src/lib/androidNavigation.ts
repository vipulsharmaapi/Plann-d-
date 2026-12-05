import { App } from '@capacitor/app'
import { navigate } from './navigation'
import { sharedPlanId } from './platform'

// The sheets already implement cancellation and draft restoration through the dialog cancel event.
export function handleAndroidBack(canGoBack: boolean) {
  const sheet = Array.from(document.querySelectorAll<HTMLDialogElement>('dialog[open]')).at(-1)
  if (sheet) {
    sheet.dispatchEvent(new Event('cancel', { cancelable: true }))
  } else if (canGoBack) {
    history.back()
  } else if (location.search) {
    const params = Array.from(new URLSearchParams(location.search).keys())
    navigate(Object.fromEntries(params.map((key) => [key, null])), 'replace')
  } else {
    void App.minimizeApp()
  }
}

export function listenToAndroidNavigation(
  onLaunch: (planId: string | null) => void,
  onOpenPlan: (planId: string) => void,
) {
  let active = true
  let receivedLink = false
  const linkListener = App.addListener('appUrlOpen', ({ url }) => {
    if (!active) return
    const id = sharedPlanId(url)
    if (id) {
      receivedLink = true
      onOpenPlan(id)
    }
  })
  const backListener = App.addListener('backButton', ({ canGoBack }) => {
    if (active) handleAndroidBack(canGoBack)
  })
  // A newer incoming intent takes precedence over getLaunchUrl's initial intent.
  void App.getLaunchUrl()
    .then((launch) => {
      if (active && !receivedLink) onLaunch(sharedPlanId(launch?.url))
    })
    .catch(() => {
      if (active && !receivedLink) onLaunch(null)
    })
  return () => {
    active = false
    void linkListener.then((listener) => listener.remove())
    void backListener.then((listener) => listener.remove())
  }
}
