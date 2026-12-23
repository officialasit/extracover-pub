// Shown on the landing page and in the SDK's launch post.
// This feature is real: these files pass `ec-feature check` and `ec-feature test`
// as they are, and images/blog/sdk-six.webp is what `ec-feature preview --background`
// drew over public/images/stadium-blue-hour-gpt.webp, cropped.
export const sixExample = `local M = {}
local left, batter = 0, ""

function M.reset() left = 0 end

function M.onMoment(name, info)
  if info.six then left, batter = 3, info.batter or "" end
end

function M.draw(canvas, dt)
  if left <= 0 then return end
  left = left - dt
  canvas.text(560, 150, "SIX!", { size = "huge", width = 800, align = "centre" })
  canvas.text(560, 260, batter, { size = "medium", width = 800, align = "centre" })
end

return M`;
