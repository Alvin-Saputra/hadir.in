export default defineEventHandler(async (event) => {
  await clearUserSession(event)

  setResponseStatus(event, 200)

  return { message: 'Berhasil Logout' }
})
