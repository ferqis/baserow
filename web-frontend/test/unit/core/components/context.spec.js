import { mount } from '@vue/test-utils'
import Context from '@baserow/modules/core/components/Context'

describe('Context.vue', () => {
  it('renders the slot content when openedOnce is true', () => {
    const wrapper = mount(Context, {
      data() {
        return {
          openedOnce: true,
        }
      },
      slots: {
        default: 'Test Content',
      },
    })

    expect(wrapper.text()).toContain('Test Content')
  })

  it('does not render the slot content when openedOnce is false', () => {
    const wrapper = mount(Context, {
      data() {
        return {
          openedOnce: false,
        }
      },
      slots: {
        default: 'Test Content',
      },
    })

    expect(wrapper.text()).not.toContain('Test Content')
  })

  it('adds the visibility-hidden class when open or updatedOnce is false', () => {
    const wrapper = mount(Context, {
      data() {
        return {
          open: false,
          updatedOnce: false,
        }
      },
    })

    const contextEl = wrapper.find('[ref="contextEl"]').exists()
      ? wrapper.find('[ref="contextEl"]')
      : wrapper.find('.context')
    expect(contextEl.classes()).toContain('visibility-hidden')
  })

  it('does not add the visibility-hidden class when open and updatedOnce are true', () => {
    const wrapper = mount(Context, {
      data() {
        return {
          open: true,
          updatedOnce: true,
        }
      },
    })

    const contextEl = wrapper.find('.context')
    expect(contextEl.classes()).not.toContain('visibility-hidden')
  })

  it('adds the context--overflow-scroll class when overflowScroll prop is true', () => {
    const wrapper = mount(Context, {
      propsData: {
        overflowScroll: true,
      },
    })

    const contextEl = wrapper.find('.context')
    expect(contextEl.classes()).toContain('context--overflow-scroll')
  })

  it('does not add the context--overflow-scroll class when overflowScroll prop is false', () => {
    const wrapper = mount(Context, {
      propsData: {
        overflowScroll: false,
      },
    })

    const contextEl = wrapper.find('.context')
    expect(contextEl.classes()).not.toContain('context--overflow-scroll')
  })

  it('sets the correct default props', () => {
    const wrapper = mount(Context)

    expect(wrapper.props('hideOnClickOutside')).toBe(true)
    expect(wrapper.props('overflowScroll')).toBe(false)
    expect(typeof wrapper.props('maxHeightIfOutsideViewport')).toBe('boolean')
    expect(wrapper.props('maxHeightIfOutsideViewport')).toBe(false)
  })

  it('toggles the open state when the toggle method is called', async () => {
    const wrapper = mount(Context)
    const target = document.createElement('div')

    expect(wrapper.vm.open).toBe(false)

    wrapper.vm.toggle(target)
    await wrapper.vm.$nextTick()

    expect(wrapper.vm.open).toBe(true)
  })

  it('sets the opener when the toggle method is called with a target', async () => {
    const wrapper = mount(Context)
    const target = document.createElement('div')

    expect(wrapper.vm.opener).toBe(null)

    wrapper.vm.toggle(target)
    await wrapper.vm.$nextTick()

    expect(wrapper.vm.opener).toBe(target)
  })

  it('positions a menu within a scrolled viewport when its anchor is partly outside', () => {
    vi.stubGlobal('innerWidth', 375)
    vi.stubGlobal('scrollX', 156)
    const wrapper = mount(Context, { props: { horizontalViewportMargin: 8 } })
    try {
      const menu = wrapper.vm.getTeleportedElement()
      vi.spyOn(menu, 'offsetWidth', 'get').mockReturnValue(359)
      vi.spyOn(menu, 'getBoundingClientRect').mockReturnValue(
        new DOMRect(0, 0, 359, 287)
      )
      const anchor = document.createElement('button')
      vi.spyOn(anchor, 'getBoundingClientRect').mockReturnValue(
        new DOMRect(294, 51, 99, 32)
      )
      expect(
        wrapper.vm.calculatePositionElement(anchor, 'bottom', 'left', 10, 0)
      ).toMatchObject({ left: 164, right: null })
    } finally {
      wrapper.unmount()
      vi.unstubAllGlobals()
    }
  })

  it('moves a menu that fits on neither side of its anchor onto the screen, and leaves one that fits where it is', () => {
    vi.stubGlobal('innerWidth', 420)
    vi.stubGlobal('scrollX', 0)
    const wrapper = mount(Context)
    try {
      const menu = wrapper.vm.getTeleportedElement()
      vi.spyOn(menu, 'offsetWidth', 'get').mockReturnValue(390)
      vi.spyOn(menu, 'getBoundingClientRect').mockReturnValue(
        new DOMRect(0, 0, 390, 200)
      )
      const anchor = document.createElement('button')
      const anchorRect = vi.spyOn(anchor, 'getBoundingClientRect')

      // A 390px menu next to an anchor at 318px has no room on either side of a 420px viewport, so it is moved onto
      // the screen with the default 8px margin.
      anchorRect.mockReturnValue(new DOMRect(318, 51, 10, 32))
      expect(
        wrapper.vm.calculatePositionElement(anchor, 'bottom', 'left', 10, 0)
      ).toMatchObject({ left: 22, right: null })

      // Next to an anchor that has room on its left, the position is not clamped.
      anchorRect.mockReturnValue(new DOMRect(10, 51, 10, 32))
      expect(
        wrapper.vm.calculatePositionElement(anchor, 'bottom', 'left', 10, 0)
      ).toMatchObject({ left: 10, right: null })
    } finally {
      wrapper.unmount()
      vi.unstubAllGlobals()
    }
  })
})
