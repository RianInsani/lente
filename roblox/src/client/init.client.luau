local Players = game:GetService("Players")
local RunService = game:GetService("RunService")
local UserInputService = game:GetService("UserInputService")
local ContextActionService = game:GetService("ContextActionService")
local Lighting = game:GetService("Lighting")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Descent = require(ReplicatedStorage:WaitForChild("Lente"):WaitForChild("Descent"))

local player = Players.LocalPlayer
local camera = workspace.CurrentCamera
while not camera do
	workspace:GetPropertyChangedSignal("CurrentCamera"):Wait()
	camera = workspace.CurrentCamera
end
camera.CameraType = Enum.CameraType.Scriptable
camera.FieldOfView = 65
Lighting.ClockTime = 16.5
Lighting.Brightness = 2
Lighting.Ambient = Color3.fromRGB(144, 157, 174)
Lighting.OutdoorAmbient = Color3.fromRGB(164, 175, 190)
Lighting.FogColor = Color3.fromRGB(156, 176, 198)
Lighting.FogStart = 85
Lighting.FogEnd = 235

local world = Instance.new("Folder", workspace)
world.Name = "Lente Descent"
local scenery = Instance.new("Folder", world)
local skier = Instance.new("Model", world)
skier.Name = "Skier"
local snow = Color3.fromRGB(219, 229, 236)
local pine = Color3.fromRGB(48, 76, 90)
local ink = Color3.fromRGB(24, 39, 57)
local ivory = Color3.fromRGB(246, 239, 221)
local rust = Color3.fromRGB(172, 74, 49)
local darkSnow = Color3.fromRGB(198, 214, 229)
local function part(parent, size, pose, color, className)
	local item = Instance.new(className or "Part")
	item.Size = size
	item.CFrame = pose
	item.Color = color
	item.Material = Enum.Material.SmoothPlastic
	item.Anchored = true
	item.CanCollide = false
	item.CanQuery = false
	item.CanTouch = false
	item.TopSurface = Enum.SurfaceType.Smooth
	item.BottomSurface = Enum.SurfaceType.Smooth
	item.Parent = parent
	return item
end
local function skierPart(size, x, y, z, color)
	return part(skier, size, CFrame.new(x, y, z), color)
end
local root = skierPart(Vector3.new(0.1, 0.1, 0.1), 0, 0, 0, ink)
root.Transparency = 1
skier.PrimaryPart = root
for _, x in {-0.23, 0.23} do
	skierPart(Vector3.new(0.15, 0.08, 2.3), x, 0.07, -0.05, ivory)
	skierPart(Vector3.new(0.24, 0.58, 0.27), x, 0.43, 0.08, ink)
	skierPart(Vector3.new(0.19, 0.62, 0.22), x * 2.35, 0.94, -0.04, rust)
end
skierPart(Vector3.new(0.76, 0.67, 0.46), 0, 0.99, 0, rust)
skierPart(Vector3.new(0.45, 0.4, 0.43), 0, 1.51, -0.08, ink).Shape = Enum.PartType.Ball

local chunks = {}
local obstacles = {}
local chunkLength = 36
local function tree(parent, x, d, height)
	local y = Descent.floor(d)
	part(parent, Vector3.new(0.35, height, 0.35), CFrame.new(x, y + height / 2, -d), ink)
	for layer = 1, 3 do
		local width = (4 - layer) * height * 0.23
		local center = CFrame.new(x, y + height * (0.22 + layer * 0.2), -d)
		for angle = 0, 3 do
			part(parent, Vector3.new(width, height * 0.43, width * 0.5),
				center * CFrame.Angles(0, angle * math.pi / 2, 0) * CFrame.new(0, 0, -width * 0.23),
				pine:Lerp(snow, layer * 0.07 + (angle % 2) * 0.10), "WedgePart")
		end
	end
end
local function createChunk(index)
	local folder = Instance.new("Folder", scenery)
	local start = index * chunkLength
	local center = start + chunkLength / 2
	local pitch = -math.atan(Descent.Grade)
	local slope = CFrame.new(0, Descent.floor(center), -center) * CFrame.Angles(pitch, 0, 0)
	local length = chunkLength * math.sqrt(1 + Descent.Grade ^ 2) + 0.04
	part(folder, Vector3.new(150, 1, length), slope * CFrame.new(0, -0.5, 0), snow)
	local random = Random.new(index + 9311)
	for _, side in {-1, 1} do
		for _ = 1, 3 do
			local d = start + random:NextNumber(1, chunkLength - 1)
			tree(folder, side * random:NextNumber(18, 43), d, random:NextNumber(4, 10))
		end
		local d = start + random:NextNumber(3, chunkLength - 2)
		local ridge = part(folder, Vector3.new(random:NextNumber(22, 46), random:NextNumber(10, 29), 31),
			CFrame.new(side * random:NextNumber(44, 66), Descent.floor(d) + 1, -d)
			* CFrame.Angles(0, random:NextNumber(-1, 1), 0), darkSnow, "WedgePart")
		ridge.CastShadow = false
	end
	local props = {}
	if index >= 0 then
		for row = 1, 3 do
			local d = start + row * 10
			if d >= 30 then
				local x = random:NextNumber(-11, 11)
				local y = Descent.floor(d)
				local size = random:NextNumber(1.1, 2.2)
				part(folder, Vector3.new(size, size * 0.60, size * 1.15),
					CFrame.new(x, y + size * 0.30, -d) * CFrame.Angles(0, random:NextNumber(0, 6), 0),
					Color3.fromRGB(98, 116, 134), "WedgePart")
				table.insert(props, {x = x, distance = d, radius = size * 0.55 + 0.42, height = size * 0.60})
			end
		end
	end
	chunks[index] = {folder = folder, props = props}
end
local visibleChunk
local function stream(distance)
	local index = math.floor(distance / chunkLength)
	if index == visibleChunk then
		return
	end
	visibleChunk = index
	for key, chunk in chunks do
		if key < index - 2 or key > index + 6 then
			chunk.folder:Destroy()
			chunks[key] = nil
		end
	end
	table.clear(obstacles)
	for key = index - 2, index + 6 do
		if not chunks[key] then
			createChunk(key)
		end
		for _, prop in chunks[key].props do
			table.insert(obstacles, prop)
		end
	end
end

local gui = Instance.new("ScreenGui")
gui.Name = "Lente"
gui.ResetOnSpawn = false
gui.ScreenInsets = Enum.ScreenInsets.CoreUISafeInsets
gui.Parent = player:WaitForChild("PlayerGui")
local function widget(class, name, value, width, height, x, y, parent)
	local item = Instance.new(class)
	item.Name = name
	item.Size = UDim2.fromOffset(width, height)
	item.Position = UDim2.fromScale(x, y)
	item.AnchorPoint = Vector2.new(0.5, 0.5)
	item.BackgroundTransparency = 1
	item.Text = value
	item.TextColor3 = ivory
	item.TextStrokeTransparency = 0.65
	item.Font = Enum.Font.Gotham
	item.TextSize = 17
	item.Parent = parent or gui
	return item
end
local function button(name, value, width, height, x, y)
	local item = widget("TextButton", name, value, width, height, x, y)
	item.BackgroundTransparency = 0.08
	item.BackgroundColor3 = ink
	item.TextStrokeTransparency = 1
	local corner = Instance.new("UICorner", item)
	corner.CornerRadius = UDim.new(0, 12)
	return item
end
local function heading(name, text, size, y)
	local item = widget("TextLabel", name, text, 280, 72, 0.5, y)
	item.Font = Enum.Font.Garamond
	item.TextSize = size
	return item
end
local title = heading("Title", "Lente", 64, .31)
local subtitle = heading("Subtitle", "a slow descent", 25, .40)
local start = button("Start", "Start descent", 180, 49, .5, .52)
local distanceLabel = widget("TextLabel", "Distance", "", 245, 38, .5, .10)
local bestLabel = widget("TextLabel", "Best", "", 245, 28, .5, .15)
local menuButton = button("Menu", "Menu", 82, 40, .79, .23)
local view = button("Camera", "Chase", 82, 40, .21, .23)
local left = button("Left", "‹", 64, 56, .18, .87)
local right = button("Right", "›", 64, 56, .82, .87)
left.TextSize, right.TextSize = 34, 34
local jump = button("Jump", "Jump", 88, 56, .5, .87)
local config = {style = "Facets", slope = false, notes = true, shadows = Lighting.GlobalShadows}
local notes = require(script:WaitForChild("Notes"))
local note = widget("TextLabel", "StarNote", "", 300, 62, .5, .33)
note.TextSize = 14
note.TextWrapped = true
note.Visible = false
local run = Descent.new()
local state, best, slopeView = "ready", 0, false
local accumulator = 0
local held = {}
local function show()
	local running = state == "running"
	title.Text = state == "crashed" and "Run ended" or "Lente"
	title.Visible = not running
	subtitle.Visible = state == "ready"
	start.Visible = not running
	start.Text = state == "crashed" and "Descend again" or "Start descent"
	menuButton.Visible = true
	view.Text = slopeView and "Slope" or "Chase"
	left.Visible = running and UserInputService.TouchEnabled
	right.Visible = left.Visible
	jump.Visible = left.Visible
end
local function activate()
	if state == "running" then return end
	do
		run = Descent.new()
		stream(0)
		Lighting.ClockTime = 16.5
	end
	table.clear(held)
	accumulator = 0
	state = "running"
	show()
end
local function applySettings()
	slopeView = config.slope
	Lighting.GlobalShadows = config.shadows
	local starry = config.style == "Starry"
	Lighting.FogColor = starry and Color3.fromRGB(43,63,115) or Color3.fromRGB(156,176,198)
	Lighting.Ambient = starry and Color3.fromRGB(91,107,169) or Color3.fromRGB(144,157,174)
	show()
end
local settings = require(script:WaitForChild("Menu"))(gui, config, applySettings, function()
	state = "ready"
	activate()
end)
local function toggleView()
	config.slope = not config.slope
	applySettings()
end
start.Activated:Connect(function()
	settings(false)
	activate()
end)
menuButton.Activated:Connect(function() settings() end)
view.Activated:Connect(toggleView)
jump.Activated:Connect(function()
	if state == "running" then Descent.jump(run) end
end)
for _, pair in {{left, -1}, {right, 1}} do
	pair[1].InputBegan:Connect(function(input)
		if input.UserInputType == Enum.UserInputType.Touch then held[input] = pair[2] end
	end)
end
UserInputService.InputEnded:Connect(function(input) held[input] = nil end)
UserInputService.WindowFocusReleased:Connect(function() table.clear(held) end)
local function bind(name, callback, ...)
	ContextActionService:BindAction(name, function(_, inputState, input)
		callback(inputState, input)
		return Enum.ContextActionResult.Sink
	end, false, ...)
end
local function steer(direction)
	return function(inputState, input)
		if inputState == Enum.UserInputState.Begin then
			held[input.KeyCode] = direction
		elseif inputState == Enum.UserInputState.End or inputState == Enum.UserInputState.Cancel then
			held[input.KeyCode] = nil
		end
	end
end
bind("LenteLeft", steer(-1), Enum.KeyCode.A, Enum.KeyCode.Left, Enum.KeyCode.DPadLeft)
bind("LenteRight", steer(1), Enum.KeyCode.D, Enum.KeyCode.Right, Enum.KeyCode.DPadRight)
bind("LenteJump", function(inputState)
	if inputState == Enum.UserInputState.Begin then
		if state == "running" then Descent.jump(run) else settings(false) activate() end
	end
end, Enum.KeyCode.Space, Enum.KeyCode.ButtonA)
bind("LenteMenu", function(inputState)
	if inputState == Enum.UserInputState.Begin then settings() end
end, Enum.KeyCode.P, Enum.KeyCode.ButtonY)

stream(0)
show()
RunService:BindToRenderStep("LenteCamera", Enum.RenderPriority.Camera.Value + 1, function(delta)
	if state == "running" then
		accumulator += math.min(delta, 0.05)
		local direction = 0
		for _, value in held do direction += value end
		while accumulator + 0.000001 >= Descent.Step and not run.crashed do
			Descent.step(run, direction, obstacles)
			accumulator = math.max(0, accumulator - Descent.Step)
		end
		stream(run.distance)
		if run.crashed then
			settings(false)
			state = "crashed"
			best = math.max(best, math.floor(run.distance))
			table.clear(held)
			show()
		end
	end
	local d, x = run.distance, run.x
	local y = Descent.floor(d)
	local rigPose = CFrame.new(x, y + run.lift, -d) * CFrame.Angles(-math.atan(Descent.Grade), -run.velocity * .036, -run.velocity * .028)
	skier:PivotTo(rigPose)
	local portrait = camera.ViewportSize.X < camera.ViewportSize.Y
	local offset = slopeView and Vector3.new(10, 23, 13) or Vector3.new(0, portrait and 6.5 or 5.8, portrait and 12 or 10)
	local eye = Vector3.new(x * .78, y, -d) + offset
	local target = Vector3.new(x * .70, y - 3, -d - (slopeView and 11 or 16))
	camera.CFrame = CFrame.lookAt(eye, target)
	camera.Focus = CFrame.new(target)
	local minute = 16 * 60 + 30 + run.seconds * 5
	distanceLabel.Text = string.format("%d m   ·   %02d:%02d", math.floor(d), math.floor(minute / 60) % 24, math.floor(minute) % 60)
	bestLabel.Text = string.format("Best   %d m", best)
	Lighting.ClockTime = config.style == "Starry" and 0.5 or (minute / 60) % 24
	note.Visible = config.notes and state == "running" and run.seconds % 14 < 10
	if note.Visible then note.Text = notes[math.floor(run.seconds / 14) % #notes + 1] end
end)
