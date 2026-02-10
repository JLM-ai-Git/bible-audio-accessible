CREATE TABLE `userPreferences` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`bibleTranslation` varchar(50) NOT NULL DEFAULT 'ls1910',
	`lastBookName` varchar(100),
	`lastBookId` varchar(10),
	`lastChapter` int,
	`lastVerse` int,
	`speechLanguage` varchar(10) NOT NULL DEFAULT 'fr-FR',
	`speechRate` varchar(5) NOT NULL DEFAULT '1',
	`speechPitch` varchar(5) NOT NULL DEFAULT '1',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `userPreferences_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `userPreferences` ADD CONSTRAINT `userPreferences_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;