import { Module, forwardRef } from '@nestjs/common';
import { MongoDBModule } from 'src/kernel';
import { FeedModule } from 'src/modules/feed/feed.module';
import { MongooseModule } from '@nestjs/mongoose';
import { CommentReaction, CommentReactionSchema } from 'src/modules/reaction/schemas';
import { ReactionController, AdminCommentReactionController, CommentReactionController } from 'src/modules/reaction/controllers';
import { AdminCommentReactionService, CommentReactionService, ReactionService } from 'src/modules/reaction/services';
import { CommentModule } from 'src/modules/comment/comment.module';
import { reactionProviders } from './providers/reaction.provider';
import { UserModule } from '../user/user.module';
import { AuthModule } from '../auth/auth.module';
import { PerformerModule } from '../performer/performer.module';
import { PerformerAssetsModule } from '../performer-assets/performer-assets.module';
import { DeletePerformerReactionListener, DeleteAssetsListener } from './listeners';
import { FileModule } from '../file/file.module';
import { FollowModule } from '../follow/follow.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: CommentReaction.name,
        schema: CommentReactionSchema
      }
    ]),
    MongoDBModule,
    forwardRef(() => UserModule),
    forwardRef(() => AuthModule),
    forwardRef(() => PerformerModule),
    forwardRef(() => PerformerAssetsModule),
    forwardRef(() => FeedModule),
    forwardRef(() => FileModule),
    forwardRef(() => FollowModule),
    forwardRef(() => CommentModule)
  ],
  providers: [
    ...reactionProviders,
    ReactionService,
    DeletePerformerReactionListener,
    DeleteAssetsListener,
    AdminCommentReactionService,
    CommentReactionService
  ],
  controllers: [ReactionController, AdminCommentReactionController, CommentReactionController],
  exports: [ReactionService, CommentReactionService]
})
export class ReactionModule { }
