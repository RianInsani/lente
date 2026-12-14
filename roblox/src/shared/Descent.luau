local Descent = {}
Descent.Step = 1 / 120
Descent.Lane = 13
Descent.Grade = 0.2

function Descent.new()
	return { x = 0, velocity = 0, distance = 0, lift = 0, jumpVelocity = 0, seconds = 0, crashed = false }
end

function Descent.jump(run)
	if not run.crashed and run.lift == 0 and run.jumpVelocity == 0 then
		run.jumpVelocity = 6.4
	end
end

function Descent.step(run, steering, obstacles)
	if run.crashed then
		return
	end
	local dt = Descent.Step
	local target = math.clamp(steering, -1, 1) * 9.5
	run.velocity += (target - run.velocity) * dt * 8
	run.x = math.clamp(run.x + run.velocity * dt, -Descent.Lane, Descent.Lane)
	run.distance += (11 + 11 * math.clamp(run.distance / 900, 0, 1)) * dt
	run.seconds += dt
	if run.lift > 0 or run.jumpVelocity > 0 then
		run.lift += run.jumpVelocity * dt - 5.75 * dt * dt
		run.jumpVelocity -= 11.5 * dt
		if run.lift <= 0 then
			run.lift, run.jumpVelocity = 0, 0
		end
	end
	for _, obstacle in obstacles do
		local dx, dz = obstacle.x - run.x, obstacle.distance - run.distance
		if run.lift < obstacle.height and dx * dx + dz * dz < obstacle.radius ^ 2 then
			run.crashed = true
			return
		end
	end
end

function Descent.floor(distance)
	return 30 - distance * Descent.Grade
end

return Descent
