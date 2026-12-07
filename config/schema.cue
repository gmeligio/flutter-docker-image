import "strings"

import "list"

#SemverMinor: =~"^\\d+\\.\\d+$"
#SemverPatch: =~"^\\d+\\.\\d+\\.\\d+$"
#SemverQuad:  =~"^\\d+\\.\\d+\\.\\d+\\.\\d+$"

#Int: {version!: int}
#Minor: {version!: #SemverMinor}
#Patch: {version!: #SemverPatch}
#Quad: {version!: #SemverQuad}

#WindowsToolchain: {
	git: #Patch
	vsBuildTools: {
		cmakeProject: #Quad
		windows11Sdk: {
			build!: int
		}
		vcTools: #Quad
	}
}

// One published image. Conditional fields rather than a disjunction
// (#LinuxImage | #WindowsImage): CUE cannot pick a branch and reports every
// field of both as incomplete.
#Image: {
	name!:             string
	shortDescription!: strings.MaxRunes(100) // Docker Hub truncates beyond this
	buildCommand!:     string
	scout!:            bool
	prTag!:            bool
	dockerfile!:       "android" | "windows"

	if dockerfile == "android" {
		target!:     string
		testConfig!: string
	}

	if dockerfile == "windows" {
		scout: false // Docker Scout does not support Windows images
		prTag: false // windows.yml builds with push: false, so no tag to clean up
	}
}

#Images: {
	images!: [...#Image] & list.MinItems(1) & list.UniqueItems
}

#Version: {
	flutter!: {
		channel!: "stable"
		commit!:  strings.MaxRunes(40)
		version!: #SemverPatch
	}

	android!: {
		platforms!:    [...#Int] & list.MinItems(1) & list.UniqueItems
		java!:         #Int
		gradle!:       #Minor | #Patch
		cmdlineTools!: #Minor
		buildTools!:   #Patch
		ndk!:          #Patch
		cmake!:        #Patch
	}

	fastlane!: #Patch

	windows!: #WindowsToolchain
}
