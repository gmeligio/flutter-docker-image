package config

import "list"

#CommandTests: {
	name: _
	setup?: _
	teardown?: _
	command: _
	args: _
	expectedOutput?: [string]
	excludedOutput?: _
}

#FileContentTests: {
	name: string
	path: _
	expectedContents: [string]
}

#ContainerStructureTest: {
	schemaVersion: _
	commandTests: [...#CommandTests]
	fileContentTests: [...#FileContentTests]
}

input: #ContainerStructureTest

android_cmdline_tools_version: string @tag(android_cmdline_tools_version)
android_ndk_version: string @tag(android_ndk_version)
android_sdk_build_tools_version: string @tag(android_sdk_build_tools_version)
android_java_version: string @tag(android_java_version)

output: {
	schemaVersion: input.schemaVersion
	
	commandTests: list.Concat([
		list.Take(input.commandTests, 1),
		if len(input.commandTests) >= 4 {
			[
				{
					name: input.commandTests[1].name
					command: input.commandTests[1].command
					args: input.commandTests[1].args
					expectedOutput: [android_sdk_build_tools_version]
				},
				{
					name: input.commandTests[2].name
					command: input.commandTests[2].command
					args: input.commandTests[2].args
					expectedOutput: [android_ndk_version]
				},
				// android.java.version is hand-set: docs/adr/0001-image-jdk-follows-debian-default.md
				{
					name: input.commandTests[3].name
					command: input.commandTests[3].command
					args: input.commandTests[3].args
					expectedOutput: [android_java_version]
				}
			]
		},
		list.Drop(input.commandTests, 4),
	])
	
	fileContentTests: list.Concat([
		[
			{
				name:             "Android SDK Command-line Tools is version \(android_cmdline_tools_version)"
				path:             input.fileContentTests[0].path
				expectedContents: ["""
					Pkg.Revision=\(android_cmdline_tools_version)
					Pkg.Path=cmdline-tools;\(android_cmdline_tools_version)
					Pkg.Desc=Android SDK Command-line Tools
					"""]
			},
		],
		list.Drop(input.fileContentTests, 1),
	])
}
