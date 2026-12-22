it('registers a new user and opens the profile page', async () => {
    mockApi({ bookings: [] })
    const user = userEvent.setup()
    renderApp('/login')

    await user.click(screen.getByRole('tab', { name: 'Зареєструватися' }))
    await user.type(screen.getByLabelText('Ім’я'), 'Olena')
    await user.type(screen.getByLabelText('Електронна пошта'), 'olena@example.com')
    await user.type(screen.getByLabelText('Пароль'), 'carpathians123')
    await user.click(screen.getByRole('button', { name: 'Зареєструватися' }))

    expect(
      await screen.findByRole('heading', { name: 'Особистий кабінет', level: 1 }),
    ).toBeVisible()
    expect(localStorage.getItem('mountains-token')).toBe('new-user-token')
    expect(JSON.parse(localStorage.getItem('mountains-user')).name).toBe('Olena')
  })

  it('clears an invalid stored session and redirects to login', async () => {
    localStorage.setItem('mountains-token', 'stale-token')
    localStorage.setItem(
      'mountains-user',
      JSON.stringify({ id: 99, name: 'Stale', email: 'stale@example.com' }),
    )
    mockApi({ authMeStatus: 401 })

    renderApp('/profile')

    expect(await screen.findByLabelText('Електронна пошта')).toBeVisible()
    expect(localStorage.getItem('mountains-token')).toBeNull()
    expect(localStorage.getItem('mountains-user')).toBeNull()
  })
})