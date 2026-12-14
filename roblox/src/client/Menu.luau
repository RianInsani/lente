local assets = game:GetService("AssetService")
local encoding = game:GetService("EncodingService")
local function create(class, parent, properties)
	local object = Instance.new(class)
	for key, value in properties do object[key] = value end
	object.Parent = parent
	return object
end

local function art(name)
	local data = require(script.Parent[name .. "0"]) .. require(script.Parent[name .. "1"])
	local raw = encoding:Base64Decode(buffer.fromstring(data))
	local pixels = buffer.create(384 * 128 * 4)
	for index = 0, 384 * 128 - 1 do
		local source = index * 3
		local target = index * 4
		buffer.writeu8(pixels, target, buffer.readu8(raw, source + 2))
		buffer.writeu8(pixels, target + 1, buffer.readu8(raw, source + 1))
		buffer.writeu8(pixels, target + 2, buffer.readu8(raw, source))
		buffer.writeu8(pixels, target + 3, 255)
	end
	local size = Vector2.new(384, 128)
	local image = assets:CreateEditableImage({Size = size})
	image:WritePixelsBuffer(Vector2.zero, size, pixels)
	return image
end

return function(gui, config, onChange, restart)
	local panel = create("Frame", gui, {
		Name = "Settings", Size = UDim2.fromOffset(474, 436),
		Position = UDim2.fromScale(.025, .5), AnchorPoint = Vector2.new(0,.5),
		Visible = false, ZIndex = 10, Active = true, BorderSizePixel = 0,
	})
	create("UICorner", panel, {CornerRadius = UDim.new(0,16)})
	create("UIStroke", panel, {Color = Color3.fromRGB(223,214,193), Transparency = .45})
	local scale = create("UIScale", panel, {})
	local function fit()
		local size = gui.AbsoluteSize
		scale.Scale = math.min(1.15, size.Y * .96 / 436, size.X * (size.X > size.Y and .66 or .95) / 474)
	end
	gui:GetPropertyChangedSignal("AbsoluteSize"):Connect(fit)
	fit()
	local banner = create("ImageLabel", panel, {
		Name = "Alpine panorama", Size = UDim2.fromOffset(474, 94),
		ScaleType = Enum.ScaleType.Stretch, BackgroundTransparency = 1,
	})
	create("UICorner", banner, {CornerRadius = UDim.new(0,16)})
	local texts, choices = {}, {}
	local function text(value, x, y, w, h, action)
		local obj = create(action and "TextButton" or "TextLabel", panel, {
			Text = value, TextSize = 18, BackgroundTransparency = 1, BorderSizePixel = 0,
			Position = UDim2.fromOffset(x,y), Size = UDim2.fromOffset(w,h), ZIndex = 12,
		})
		if action then
			create("UICorner", obj, {CornerRadius = UDim.new(0,14)})
			obj.Activated:Connect(action)
		else
			obj.TextXAlignment = Enum.TextXAlignment.Left
		end
		table.insert(texts, obj)
		return obj
	end
	local title = text("Menu", 20, 12, 170, 64)
	title.TextSize = 40
	local function close() panel.Visible = false end
	text("×", 420, 10, 46, 46, close).TextSize = 30
	local images = {}
	local function paint()
		local night = config.style == "Starry"
		local accent = night and Color3.fromRGB(255,222,134) or Color3.fromRGB(242,230,204)
		local dark = Color3.fromRGB(19,34,56)
		panel.BackgroundColor3 = night and Color3.fromRGB(12,26,54) or Color3.fromRGB(53,71,92)
		for _, item in texts do
			item.Font = night and Enum.Font.Garamond or Enum.Font.GothamMedium
			item.TextColor3 = Color3.fromRGB(255,244,222)
		end
		for _, choice in choices do
			local selected = config[choice.key] == choice.value
			local item = choice.item
			item.BackgroundTransparency = selected and 0 or (night and 1 or .2)
			item.BackgroundColor3 = selected and accent or dark
			if selected then item.TextColor3 = dark end
		end
		local name = config.style
		if images[name] == nil then
			local ok, result = pcall(art, name)
			images[name] = ok and result or false
			if not ok then warn("Lente header unavailable", result) end
		end
		banner.Visible = images[name] ~= false
		if banner.Visible then banner.ImageContent = Content.fromObject(images[name]) end
	end
	local function option(key, value, label, x, y)
		local item = text(label, x, y, 151, 39, function()
			config[key] = value
			onChange(key)
			paint()
		end)
		item.TextSize = 16
		table.insert(choices, {item = item, key = key, value = value})
	end
	local function row(label, y)
		text(label, 18, y, 125, 39)
		create("Frame", panel, {Position = UDim2.fromOffset(18,y+42), Size = UDim2.fromOffset(438,1),
			BorderSizePixel = 0, BackgroundTransparency = .72, BackgroundColor3 = Color3.fromRGB(174,201,230)})
	end
	row("Art style", 98)
	option("style", "Facets", "Facets", 147, 98)
	option("style", "Starry", "Starry Night", 305, 98)
	row("Camera", 144)
	option("slope", true, "Slope", 147, 144)
	option("slope", false, "Chase", 305, 144)
	row("Music", 190)
	text("Recordings unavailable", 156, 190, 285, 39).TextSize = 16
	row("Graphics", 236)
	option("shadows", false, "Standard", 147, 236)
	option("shadows", true, "Shadows", 305, 236)
	row("Star notes", 282)
	local toggle
	toggle = text("", 147, 282, 88, 39, function()
		config.notes = not config.notes
		toggle.Text = config.notes and "●  On" or "○  Off"
		onChange("notes")
	end)
	toggle.Text = config.notes and "●  On" or "○  Off"
	local credits
	credits = text("›  Credits", 14, 329, 438, 42, function()
		credits.Text = credits.Text == "›  Credits" and "Lente  ·  Sky inspired by Vincent van Gogh" or "›  Credits"
	end)
	credits.TextXAlignment = Enum.TextXAlignment.Left
	local back = text("Back to slope", 18, 378, 225, 44, close)
	table.insert(choices, {item = back, key = "back", value = true})
	config.back = true
	text("New run", 247, 378, 205, 44, function()
		close()
		restart()
	end)
	return function(visible)
		panel.Visible = visible == nil and not panel.Visible or visible == true
		if panel.Visible then paint() end
	end
end
